import AWS from 'aws-sdk';

import Order from '../models/orderModel.js';
import Customer from '../models/customerModel.js';
import Product from '../models/productModel.js';
import Inventory from '../models/inventoryModel.js';

const sqs = new AWS.SQS({ region: 'your-region' });
const orderVerificationQueueUrl = 'https://sqs.your-region.amazonaws.com/your-account-id/OrderVerificationQueue';
const paymentProcessingQueueUrl = 'https://sqs.your-region.amazonaws.com/your-account-id/PaymentProcessingQueue';
const inventoryCheckQueueUrl = 'https://sqs.your-region.amazonaws.com/your-account-id/InventoryCheckQueue';
const shipmentPreparationQueueUrl = 'https://sqs.your-region.amazonaws.com/your-account-id/ShipmentPreparationQueue';

const orderController = {};

orderController.orderDetails = async (req, res, next) => {
    if (!req.params.orderId) {
        return res.status(200).json({ status_code: 400, message: "Invalid Params" });
    }
    else {
        try {
            let orderData = {};
            let orderId = req.params.orderId;
            let orderDetails = await Order.findById(orderId); 
            if(orderDetails){
                orderData.orderId = orderDetails._id;
                orderData.customerId = orderDetails.customerId;
                orderData.customerName = orderDetails.customerName;
                orderData.customerEmail = orderDetails.customerEmail;
                orderData.productId = orderDetails.productId;
                orderData.productName = orderDetails.productName;
                orderData.status = orderDetails.status;
                return res.status(200).json({
                    status_code: 200,
                    result: orderData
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

orderController.getAllOrders = async (req, res, next) => {
    try {
        let orderData = [];
        let orderDetails = await Order.find();
        if(orderDetails){
            orderDetails.forEach(data => {
                let orderArray = {};
                orderArray.orderId = data._id;
                orderArray.customerId = data.customerId;
                orderArray.customerName = data.customerName;
                orderArray.customerEmail = data.customerEmail;
                orderArray.productId = data.productId;
                orderArray.productName = data.productName;
                orderArray.status = data.status;
                orderData.push(orderArray);
            });
            return res.status(200).json({
                status_code: 200,
                result: orderData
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
};

async function processOrders(queueUrl) {
    const params = {
        QueueUrl: queueUrl,
        MaxNumberOfMessages: 10, 
        WaitTimeSeconds: 20, 
    };

    const messages = await sqs.receiveMessage(params).promise();

    if (messages.Messages) {
        let queueMessage = JSON.stringify(messages.Messages[0]);
        return queueMessage;
        
        // If we want to delete the message from the current queue
        /*  const deleteParams = {
            QueueUrl: queueUrl,
            ReceiptHandle: messages.Messages[0].ReceiptHandle,
        };
        await sqs.deleteMessage(deleteParams).promise(); */
    } 
}

orderController.updateOrder = async (req, res, next) => {
    if (!req.body.orderId || !req.body.status) {
        return res.status(200).json({ status_code: 400, message: "Invalid Params" });
    }
    else {
        try {
            let orderData = {};
            let orderId = req.body.orderId;
            let status = req.body.status;
            let orderDetails = await Order.findById(orderId);
            if(!orderDetails){
                return res.status(200).json({ status_code: 400, message: "Order doen't exist" });
            }

            let queueMessage = '';
            if(status == 'approve'){
                orderData.status = 'verified';
                queueMessage  = await processOrders(orderVerificationQueueUrl);
            } else if(status == 'payment_complete'){
                orderData.status = 'processing';
                queueMessage  = await processOrders(paymentProcessingQueueUrl);
            } else if(status == 'shipped'){
                orderData.status = 'shipped';
                queueMessage  = await processOrders(shipmentPreparationQueueUrl);
            } else if(status == 'complete'){
                orderData.status = 'completed';
                let productDetails = await Product.findById(orderDetails.productId);
                await updateInventory(productDetails, 'complete');
                queueMessage  = await processOrders(inventoryCheckQueueUrl);
            } 
            Order.findByIdAndUpdate(orderId, orderData)
                .then(async function (orderDetails) {
                    return res.status(200).json({
                        status_code: 200,
                        queue_message: queueMessage,
                        message: "Order has been updated successfully"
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

async function updateInventory(productDetails, type){
    let inventoryData = await Inventory.findOne({ productId: productDetails._id });
    if(inventoryData){
        let inventoryId = inventoryData._id;
        let purchasedCount = inventoryData.purchasedCount ? inventoryData.purchasedCount : 0;
        let totalCount = inventoryData.totalCount ? inventoryData.totalCount : 0;
        if(type == 'pending'){
            totalCount = totalCount + 1;
            await Inventory.findByIdAndUpdate(inventoryId, { totalCount : totalCount} );
        }
        if(type == 'complete'){
            purchasedCount = purchasedCount + 1;
            await Inventory.findByIdAndUpdate(inventoryId, { purchasedCount : purchasedCount} );
        }
    } else {
        let inventData = {};
        inventData.productName = productDetails.name;
        inventData.productId = productDetails._id;
        inventData.totalCount = 1;
        let newOrder = new Inventory(inventData);
        await newOrder.save()
    }
}

orderController.createOrder = async (req, res, next) => {
    if (!req.body.customerId || !req.body.productId){
        return res.status(200).json({ status_code: 400, message: "Invalid Params" });
    }
    else {
        try {
            let orderData = {};
            let customerId = req.body.customerId;
            let productId = req.body.productId;
            let customerDetails = await Customer.findById(customerId);
            let productDetails = await Product.findById(productId);
            orderData.customerId = customerId;
            orderData.customerName = customerDetails.name;
            orderData.customerEmail = customerDetails.email;
            orderData.productId = productId;
            orderData.productName = productDetails.name;
            let newOrder = new Order(orderData);
            await newOrder.save()
                .then(async function (orderDetails) {
                    await updateInventory(productDetails, 'pending');
                    return res.status(200).json({
                        status_code: 200,
                        message: "Order has been saved successfully"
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

export default orderController;