import otpGenerate from "../utils/otpGenerater.js";

//send otp to phone number
const sendOtpToPhoneNumber = async (phoneNumber, otp) => {
  try {
    console.log("sending otp to this number", phoneNumber);
    if (!phoneNumber) {
      throw new Error("phone number is required");
    }
    // const response = await client.verify.v2
    //   .services(serviceSid)
    //   .verifications.create({
    //     to: phoneNumber,
    //     channel: "sms",
    //   });

    // let otp = otpGenerate();

    let formattedDate = new Date().toLocaleString("en-US", {
      hour12: true,
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      weekday: "short",
      year: "numeric",
      month: "long",
      day: "2-digit",
    });

    // Send SMS via custom API
    const smsResponse = await fetch(process.env.SMS_HOST, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: process.env.SMS_AUTHORIZATION_TOKEN,
      },
      body: JSON.stringify({
        to: phoneNumber,
        message: `Your OTP code is ${otp} \n Sent on ${formattedDate}`,
      }),
    });

    if (smsResponse.status == 200) {
      console.log(`OTP ${otp} sent to ${phoneNumber} successfully.`);
      return `OTP ${otp} sent to ${phoneNumber} successfully.`;
    }
  } catch (error) {
    console.error(error);
    throw new Error("Failed to send otp");
  }
};

export default sendOtpToPhoneNumber;
