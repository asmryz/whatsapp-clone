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
            return response(res, 200, "Otp send to your email", { otp, email });
        }
        if (!phoneNumber || !phoneSuffix) {
            return response(res, 400, "Phone number and phone suffix are required");
        }
        const fullPhoneNumber = `${phoneSuffix}${phoneNumber}`;
        user = await db.User.findOne({ phoneNumber });

        if (!user) {
            user = new db.User({ phoneNumber, phoneSuffix });
        }
        user.Otp = otp;
        user.OtpExpiry = expiry;
        await user.save();
        await sendOtpToPhoneNumber(fullPhoneNumber, otp);
        return response(res, 200, "Otp send successfully", { otp, user });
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
            // console.log('Phone Verification Debug:');
            // console.log('Stored OTP:', user.Otp, 'Type:', typeof user.Otp);
            // console.log('Provided OTP:', otp, 'Type:', typeof otp);
            // console.log('OTPs match:', String(user.Otp) === String(otp));
            // console.log('OTP Expiry:', user.OtpExpiry);
            // console.log('Current Time:', now);
            // console.log('Is Expired:', now > new Date(user.OtpExpiry));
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
        return response(res, 200, "OTP verified successfully", { token, user });
    } catch (error) {
        console.error(error);
        return response(res, 500, "Internal server error");
    }
};

const updateProfile = async (req, res) => {
    const { username, agreed, about } = req.body;
    const userId = req.user.userId;
    try {
        const user = await db.User.findById(userId);
        const file = req.file;
        if (file) {
            const uploadResult = await uploadFileToCloudinary(file);
            console.log(uploadResult)
            user.profilePicture = uploadResult?.secure_url;
        } else if (req.body.profilePicture) {
            user.profilePicture = req.body.profilePicture;
        }
        if (username) user.username = username;
        if (agreed) user.agreed = agreed;
        if (about) user.about = about;
        await user.save();
        return response(res, 200, 'user profile updated successfully', user)
    } catch (error) {
        console.error(error);
        return response(res, 500, "Internal server error");
    }
}

const checkAuthenticated = async (req, res) => {
    try {
        const userId = req.user.userId;
        if (!userId) {
            return response(res, 404, 'unauthorization! please login before acccess our app')
        }
        const user = await User.findById(userId);
        if (!user) {
            return response(res, 404, 'User not found');
        }
        return response(res, 200, 'user retrived and allow to use whatsapp', user);
    } catch (error) {
        console.error(error);
        return response(res, 500, "Internal server error");
    }
}


const logout = (req, res) => {
    try {
        cookie("auth_token", "", { expires: new Date(0) });
        return response(res, 200, 'user logout successfully')
    } catch (error) {
        console.error(error);
        return response(res, 500, "Internal server error");
    }
}

export default { sendOtp, verifyOtp, updateProfile, logout, checkAuthenticated };

// Mock functions for sending OTP
