import bcrypt from "bcrypt";

import Customer from '../models/customerModel.js';
import customerAuth from '../middlewares/customerAuth.js';

export const access_token_expiry = process.env.ACCESS_TOKEN_EXPIRY;

const customerController = {};

const verifyPassword = async (email, password) => {
    const customerDetails = await Customer.findOne({ email: email });
    if (!customerDetails || !bcrypt.compareSync(password, customerDetails.password)) {
        return false;
    } else {
        return true;
    }
};

const isOldPassword = async (newPassword, oldPassword) => {
    try {
        return await bcrypt.compare(newPassword, oldPassword);
    } catch (error) {
        throw error
    }
};

const isSamePassword = async (newpassword, confirmPassword) => {
    try {
        return await (newpassword === confirmPassword);
    } catch (error) {
        throw error
    }
};

customerController.signIn = async (req, res, next) => {
    if (!req.body.email || !req.body.password) {
        return res.status(200).json({ status_code: 400, message: "Invalid Params" });
    }
    else {
        try {
            let customerDetails = {};
            customerDetails = await Customer.findOne({ email: req.body.email });

            if (customerDetails) {

                const validCredentials = await verifyPassword(req.body.email, req.body.password);

                if (!validCredentials)
                    return res.status(200).json({ status_code: 400, message: "Invalid Credentials" });

                const customerData = { email: customerDetails.email };
                const access_token = customerAuth.createAccessToken(customerData, {
                    expiresIn: access_token_expiry,
                });
                return res.status(200).json({
                    status_code: 200,
                    access_token: access_token,
                    result: {
                        "id": customerDetails._id,
                        "name": customerDetails.name,
                        "email": customerDetails.email,
                    }
                });
            }
            else {
                return res.status(200).json({ status_code: 400, message: "Invalid Credentials"});
            }
        }
        catch (err) {
            return res.status(200).json({ status_code: 500, message: "Something went wrong" });
        }
    }
};

customerController.customerDetails = async (req, res, next) => {
    if (!req.params.customerId) {
        return res.status(200).json({ status_code: 400, message: "Invalid Params" });
    }
    else {
        try {
            let customerData = {};
            let customerId = req.params.customerId;
            let customerDetails = await Customer.findById(customerId); 
            if(customerDetails){
                customerData.name = customerDetails.name;
                customerData.email = customerDetails.email;
                customerData.phoneNumber = customerDetails.phoneNumber;
                customerData.bio = customerDetails.bio;
                return res.status(200).json({
                    status_code: 200,
                    result: customerData
                });
            }   
            else {
                    return res.status(200).json({ status_code: 500, message: "Something went wrong" });
            }
        }
        catch (err) {
            console.log(err);
            return res.status(200).json({ status_code: 500, message: "Something went wrong" });
        }
    }
};

customerController.updateCustomer = async (req, res, next) => {
    if (!req.body.customer_id || !req.body.name || !req.body.email) {
        return res.status(200).json({ status_code: 400, message: "Invalid Params" });
    }
    else {
        try {
            let customerData = {};
            let customerId = req.body.customer_id;
            customerData.name = req.body.name;
            customerData.email = req.body.email;
            Customer.findByIdAndUpdate(customerId, { "name": req.body.name, "email": req.body.email })
                .then(async function (customerDetails) {
                    return res.status(200).json({
                        status_code: 200,
                        message: "Customer has been updated successfully"
                    });
                })
                .catch(function (err) {
                    console.log(err);
                    return res.status(200).json({ status_code: 500, message: "Something went wrong" });
                });
        }
        catch (err) {
            console.log(err);
            return res.status(200).json({ status_code: 500, message: "Something went wrong" });
        }
    }
};

customerController.changePassword = async (req, res, next) => {
    if (!req.body.customer_id || !req.body.password || !req.body.new_password || !req.body.confirm_password) {
        return res.status(200).json({ status_code: 400, message: "Invalid Params" });
    }
    else {
        try {

            let customerId = req.body.customer_id;

            let customerDetails = await Customer.findById(customerId);

            if (!customerDetails)
                return res.status(200).json({ status_code: 401, message: "Invalid Credentials" });

            const samePasswordCheck = await isSamePassword(req.body.new_password, req.body.confirm_password);

            if (!samePasswordCheck)
                return res.status(200).json({ status_code: 400, message: "New Password & Confirm Password are not same" });

            const verifyPasswordCheck = await verifyPassword(customerDetails.email, req.body.password);

            if (!verifyPasswordCheck)
                return res.status(200).json({ status_code: 400, message: "Old Password is incorrect" });

            const oldPasswordCheck = await isOldPassword(req.body.new_password, customerDetails.password);

            if (oldPasswordCheck)
                return res.status(200).json({ status_code: 400, message: "New password cannot be same as your old password" });

            let password = req.body.new_password;
            const salt = await bcrypt.genSalt(10);
            const hashedPassword = await bcrypt.hash(password, salt);
            customerDetails.password = hashedPassword;
            await customerDetails.save();
            return res.status(200).json({
                status_code: 200,
                message: "Password has been changed successfully"
            });
        }
        catch (err) {
            return res.status(200).json({ status_code: 500, message: "Something went wrong" });
        }
    }
};


customerController.createCustomer = async (req, res, next) => {
    if (!req.body.name || !req.body.email || !req.body.password) {
        return res.status(200).json({ status_code: 400, message: "Invalid Params" });
    }
    else {
        try {
            let customerData = {};
            customerData.name = req.body.name;
            customerData.email = req.body.email;
            let password = req.body.password;
            if (req.body.phoneNumber)
                customerData.phoneNumber = req.body.phoneNumber;
            if(req.body.bio)
                customerData.bio = req.body.bio;
            const salt = await bcrypt.genSalt(10);
            const hashedPassword = await bcrypt.hash(password, salt);
            customerData.password = hashedPassword;
            let newCustomer = new Customer(customerData);
            await newCustomer.save()
                .then(async function (customerDetails) {
                    return res.status(200).json({
                        status_code: 200,
                        message: "Customer has been saved successfully"
                    });       
                })
                .catch(function (err) {
                    console.log(err);
                    return res.status(200).json({ status_code: 500, message: "Something went wrong" });
                });

        }
        catch (err) {
            console.log(err);
            return res.status(200).json({ status_code: 500, message: "Something went wrong" });
        }
    }
};

customerController.deleteCustomer = async (req, res, next) => {
    if (!req.body.customerId ) {
        return res.status(200).json({ status_code: 400, message: "Invalid Params" });
    }
    else {
        try {
            let customerId = req.body.customerId;
            Customer.findByIdAndDelete(customerId)
                .then(async function (customerDetails) {
                    return res.status(200).json({
                        status_code: 200,
                        message: "Customer has been deleted successfully"
                    });
                })
                .catch(function (err) {
                    console.log(err);
                    return res.status(200).json({ status_code: 500, message: "Something went wrong" });
                });
        }
        catch (err) {
            return res.status(200).json({ status_code: 500, message: "Something went wrong" });
        }
    }
};

export default customerController;