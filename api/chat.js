
const admin = require("firebase-admin");

function getFirebaseAdmin() {
  if (!admin.apps.length) {
    const projectId = process.env.FIREBASE_PROJECT_ID;
    const clientEmail = process.env.FIREBASE_CLIENT_EMAIL;
    const privateKey = process.env.FIREBASE_PRIVATE_KEY;

    if (!projectId || !clientEmail || !privateKey) {
      throw new Error("Firebase server credentials are missing.");
    }

    admin.initializeApp({
      credential: admin.credential.cert({
        projectId,
        clientEmail,
        privateKey: privateKey.replace(/\\n/g, "\n")
      })
    });
  }

  return admin;
}

module.exports = async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Method not allowed." });
  }

  try {
    const firebaseAdmin = getFirebaseAdmin();
    const apiKey = process.env.FREEMODEL_IN_API_KEY;

    if (!apiKey) {
      return res.status(500).json({
        error: "AI service is not configured."
      });
    }

    const authorization = req.headers.authorization || "";
    const idToken = authorization.startsWith("Bearer ")
      ? authorization.slice(7)
      : "";

    if (!idToken) {
      return res.status(401).json({ error: "Please log in again." });
    }

    await firebaseAdmin.auth().verifyIdToken(idToken);

    const messages = req.body?.messages;

    if (
      !Array.isArray(messages) ||
      messages.length === 0 ||
      messages.length > 60
    ) {
      return res.status(400).json({ error: "Invalid chat history." });
    }

    const validMessages = messages.every((message) =>
      message &&
      ["system", "user", "assistant"].includes(message.role) &&
      typeof message.content === "string" &&
      message.content.length <= 20000
    );

    if (!validMessages) {
      return res.status(400).json({ error: "Invalid message format." });
    }

    const response = await fetch(
      "https://freemodel.in/v1/chat/completions",
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${apiKey}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          model: "deepseek-v4.1-flash-1017",
          messages,
          temperature: 0.7
        })
      }
    );

    const data = await response.json();

    if (!response.ok) {
      console.error("FreeModel error:", response.status, data);

      return res.status(response.status).json({
        error:
          data?.error?.message ||
          data?.message ||
          "The AI service could not complete your request."
      });
    }

    const content = data.choices?.[0]?.message?.content;

    if (typeof content !== "string" || !content.trim()) {
      return res.status(502).json({
        error: "The AI service returned an empty response."
      });
    }

    return res.status(200).json({ content });

  } catch (error) {
    console.error("Chat API error:", error.message);

    if (
      error.code === "auth/argument-error" ||
      error.code === "auth/id-token-expired" ||
      error.code === "auth/invalid-id-token"
    ) {
      return res.status(401).json({
        error: "Your login session expired. Please log in again."
      });
    }

    return res.status(500).json({
      error: "Something went wrong. Please try again."
    });
  }
};
