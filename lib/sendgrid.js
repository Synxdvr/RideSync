const sendOTPEmail = async (email) => {
  try {
    const response = await fetch(
      "https://us-central1-ridesync-f5397.cloudfunctions.net/sendOtpEmail",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email }),
      }
    );

    if (!response.ok) {
      const errorText = await response.text();
      console.error("Error response from server:", errorText);
      throw new Error("Failed to send OTP email");
    }

    return response.json();
  } catch (error) {
    console.error("Error sending OTP email:", error);
    throw error;
  }
};

module.exports = { sendOTPEmail };
