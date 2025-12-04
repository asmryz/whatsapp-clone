import otpGenerate from "../utils/otpGenerater.js";
import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname, resolve } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
dotenv.config({ path: resolve(__dirname, '../.env') });

// const otpGenerate = () => {
//     return Math.floor(100000 + Math.random() * 900000).toString();
// }

console.log('SMS_HOST:', process.env.SMS_HOST);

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
const smsResponse = await fetch(process.env.SMS_HOST, {
//const smsResponse = await fetch(`http://192.168.1.154:8082/api/send`, {
  method: "POST",
  headers: {
    "Content-Type": "application/json",
    Authorization: `${process.env.SMS_AUTHORIZATION_TOKEN}`,
  },
  body: JSON.stringify({
    to: "+923219296968",
    message: `Your OTP code is ${otpGenerate()} \n Sent on ${formattedDate}`,
  }),
});

console.log(smsResponse);
