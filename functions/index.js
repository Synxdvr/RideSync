const functions = require("firebase-functions");
const admin = require("firebase-admin");
const sgMail = require("@sendgrid/mail");

// Initialize Firebase Admin SDK
admin.initializeApp();

// Set up SendGrid API Key
sgMail.setApiKey(functions.config().sendgrid.key);

// HTTP Function to send OTP email
exports.sendOtpEmail = functions.https.onRequest(async (req, res) => {
  const email = req.body.email;
  const otp = Math.floor(100000 + Math.random() * 900000);

  const msg = {
    to: email,
    from: "noreply@ridesync-453412.firebaseapp.com", // Replace with your verified sender email
    subject: "Your OTP Code",
    text: `Your OTP code is ${otp}`,
  };

  try {
    // Send the OTP email using SendGrid
    await sgMail.send(msg);

    // Save the OTP to Firestore
    await admin.firestore().collection("otps").doc(email).set({
      otp,
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
    });

    res.status(200).json({ message: "OTP sent successfully" });
  } catch (error) {
    console.error("Error sending OTP:", error);
    res.status(500).json({ error: error.toString() });
  }
});
