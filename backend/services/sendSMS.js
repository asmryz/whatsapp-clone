import otpGenerate from "../utils/otpGenerater.js";

// const otpGenerate = () => {
//     return Math.floor(100000 + Math.random() * 900000).toString();
// }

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
const smsResponse = await fetch(`http://10.0.139.71:8082/api/send`, {
//const smsResponse = await fetch(`http://192.168.1.154:8082/api/send`, {
  method: "POST",
  headers: {
    "Content-Type": "application/json",
    Authorization: `a56b0369-0bdc-4774-b9df-5f554a0fef68`,
  },
  body: JSON.stringify({
    to: "+923219296968",
    message: `Your OTP code is ${otpGenerate()} \n Sent on ${formattedDate}`,
  }),
});

console.log(smsResponse);
