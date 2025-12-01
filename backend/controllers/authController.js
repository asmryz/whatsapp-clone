import otpGenerate from "../utils/otpGenerater";
import response from "../utils/responseHandler";
import { db } from "../models";



//Step - 1 Send Otp
const sendotp = async (req, res) => {
    const { phoneNumber, phoneSuffix, email } = req.body;
    const otp = otpGenerate();
    const expiry = new Date(Date.now() + 5 * 60 * 1000);
    let user;
    try {
        if (email) {
            user = await User.findOne({ email });
            if (!user) {
                user = new db.User({ email })
            }
            user.email0tp = otp;
            user.email0tpExpiry = expiry;
            await user.save();
            return response(res, 200, 'Otp send to your email', { email });
        }
        if (!phoneNumber || !phoneSuffix) {
            return response(res, 400, 'Phone number and phone suffix are required');
        }
        const fullPhoneNumber = `${phoneSuffix}${phoneNumber}`;
        user = await db.User.findOne({ phoneNumber })

        if (!user) {
            user = new db.User({ phoneNumber, phoneSuffix })
        }
        await user.save();
        return response(res, 200, 'Otp send successfully', user);
    } catch (error) {
        console.error(error);
        return response(res, 500, 'Internal server error')
    }
}