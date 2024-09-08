const functions = require("firebase-functions");
const admin = require("firebase-admin");
const sgMail = require("@sendgrid/mail");

// Initialize Firebase Admin SDK
admin.initializeApp();

// Set up SendGrid API Key
sgMail.setApiKey("YOUR_SENDGRID_API_KEY");

// Function to send OTP email
exports.sendOtpEmail = functions.https.onCall(async (data, context) => {
  const email = data.email;
  const otp = Math.floor(100000 + Math.random() * 900000);

  const msg = {
    to: email,
    from: "your-email@example.com", // Replace with your verified sender email
    subject: "Your OTP Code",
    text: `Your OTP code is ${otp}`,
  };

  try {
    // Send the OTP email using SendGrid
    await sgMail.send(msg);

    // Save the OTP to Firestore or Realtime Database
    await admin.firestore().collection("otps").doc(email).set({
      otp,
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
    });

    return {message: "OTP sent successfully"};
  } catch (error) {
    console.error("Error sending OTP:", error);
    return {error: error.toString()};
  }
});
