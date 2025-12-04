import otpGenerate from "../utils/otpGenerater.js";
import response from "../utils/responseHandler.js";
import { db } from "../models/index.js";
import generateToken from "../utils/generateToken.js";
import sendOtpToEmail from "../services/emailService.js";
import sendOtpToPhoneNumber from "../services/smsService.js";

//Step - 1 Send Otp
const sendOtp = async (req, res) => {
    const { phoneNumber, phoneSuffix, email } = req.body;
    const otp = otpGenerate();
    const expiry = new Date(Date.now() + 5 * 60 * 1000);
    let user;
    try {
        if (email) {
            user = await db.User.findOne({ email });
            if (!user) {
                user = new db.User({ email });
            }
            user.Otp = otp;
            user.OtpExpiry = expiry;
            await user.save();
            await sendOtpToEmail(email, otp);
            return response(res, 200, "Otp send to your email", { email });
        }
        if (!phoneNumber || !phoneSuffix) {
            return response(res, 400, "Phone number and phone suffix are required");
        }
        const fullPhoneNumber = `${phoneSuffix}${phoneNumber}`;
        user = await db.User.findOne({ phoneNumber });

        if (!user) {
            user = new db.User({ phoneNumber, phoneSuffix });
        }
        await sendOtpToPhoneNumber(fullPhoneNumber);
        await user.save();
        return response(res, 200, "Otp send successfully", user);
    } catch (error) {
        console.error(error);
        return response(res, 500, "Internal server error");
    }
};

//Step -2 Verify Otp
const verifyOtp = async (req, res) => {
    const { phoneNumber, phoneSuffix, email, otp } = req.body;
    try {
        let user;
        if (email) {
            user = await db.User.findOne({ email });
            if (!user) {
                return response(res, 404, "User not found");
            }
            const now = new Date();
            if (
                !user.Otp ||
                String(user.Otp) !== String(otp) ||
                now > new Date(user.OtpExpiry)
            ) {
                return response(res, 400, "Invalid or expired otp");
            }
            user.isVerified = true;
            user.Otp = null;
            user.OtpExpiry = null;
            await user.save();
        } else {
            if (!phoneNumber || !phoneSuffix) {
                return response(res, 400, "Phone number and phone suffix are required");
            }
            //const fullPhoneNumber = `${phoneSuffix}${phoneNumber}`;
            user = await db.User.findOne({ phoneNumber });
            if (!user) {
                return response(res, 404, "User not found");
            }
            const now = new Date();
            if (
                !user.Otp ||
                String(user.Otp) !== String(otp) ||
                now > new Date(user.OtpExpiry)
            ) {
                return response(res, 400, "Invalid or expired otp");
            }
            user.isVerified = true;
            user.Otp = null;
            user.OtpExpiry = null;
            await user.save();
        }
        const token = generateToken(user?._id);
        res.cookie("auth_token", token, {
            httpOnly: true,
            maxAge: 1000 * 60 * 60 * 24 * 365
        });
        return response(res, 200, "OTP verified successfully", {token, user});
    } catch (error) {
        console.error(error);
        return response(res, 500, "Internal server error");
    }
};

export default { sendOtp, verifyOtp };

// Mock functions for sending OTP
