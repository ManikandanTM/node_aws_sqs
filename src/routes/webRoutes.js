import express from "express";
import dotenv from 'dotenv';
dotenv.config();
const router = express.Router();

import customerMiddleware from "../middlewares/customerAuth.js";
import customerController from "../controllers/customerController.js";
import productController  from "../controllers/productController.js";
import orderController from "../controllers/orderController.js";

// Customer routes
router.post("/signin", customerController.signIn);
router.get("/customer/:customerId", [], customerController.customerDetails);
router.post("/updatecustomer", customerMiddleware.checkJwt, customerController.updateCustomer);
router.post("/changepassword", customerMiddleware.checkJwt, customerController.changePassword);
router.post("/createcustomer", [], customerController.createCustomer);
router.post("/deletecustomer", [], customerController.deleteCustomer);  

// Product routes
router.post("/createproduct", [], productController.createProduct);
router.get("/allProducts", [], productController.getAllProducts);
router.get("/product/:productId", [], productController.productDetails);
router.post("/updateproduct", [], productController.updateProduct);
router.post("/deleteproduct", [], productController.deleteProduct);

// Order routes
router.post("/createorder", [], orderController.createOrder);
router.get("/allorders", [], orderController.getAllOrders);
router.get("/order/:orderId", [], orderController.orderDetails);
router.post("/updateorder", [], orderController.updateOrder);

export default router;

