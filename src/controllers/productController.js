import Product from '../models/productModel.js';

const productController = {};

productController.productDetails = async (req, res, next) => {
    if (!req.params.productId) {
        return res.status(200).json({ status_code: 400, message: "Invalid Params" });
    }
    else {
        try {
            let productData = {};
            let productId = req.params.productId;
            let productDetails = await Product.findById(productId); 
            if(productDetails){
                productData.productId = productDetails._id;
                productData.name = productDetails.name;
                productData.description = productDetails.description;
                productData.model = productDetails.model;
                productData.price = productDetails.price;
                return res.status(200).json({
                    status_code: 200,
                    result: productData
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

productController.getAllProducts = async (req, res, next) => {
    try {
        let productData = [];
        let productDetails = await Product.find();
        if(productDetails){
            productDetails.forEach(data => {
                let productArray = {};
                productArray.productId = data._id;
                productArray.name = data.name;
                productArray.description = data.description;
                productArray.model = data.model;
                productArray.price = data.price;
                productData.push(productArray);
            });
            return res.status(200).json({
                status_code: 200,
                result: productData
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

productController.updateProduct = async (req, res, next) => {
    if (!req.body.productId) {
        return res.status(200).json({ status_code: 400, message: "Invalid Params" });
    }
    else {
        try {
            let productData = {};
            let productId = req.body.productId;
            if(req.body.description)
                productData.description = req.body.description;
            if(req.body.model)
                productData.model = req.body.model;
            Product.findByIdAndUpdate(productId, productData )
                .then(async function (productDetails) {
                    return res.status(200).json({
                        status_code: 200,
                        message: "Profile has been updated successfully"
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

productController.createProduct = async (req, res, next) => {
    if (!req.body.name || !req.body.price) {
        return res.status(200).json({ status_code: 400, message: "Invalid Params" });
    }
    else {
        try {
            let productData = {};
            productData.name = req.body.name;
            productData.price = req.body.price;
            if (req.body.description)
                productData.description = req.body.description;
            if (req.body.model)
                productData.model = req.body.model;
            let newProduct = new Product(productData);
            await newProduct.save()
                .then(async function (productDetails) {
                    return res.status(200).json({
                        status_code: 200,
                        message: "Product has been saved successfully"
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

productController.deleteProduct = async (req, res, next) => {
    if (!req.body.productId) {
        return res.status(200).json({ status_code: 400, message: "Invalid Params" });
    }
    else {
        try {
            let productId = req.body.productId;
            Product.findByIdAndDelete(productId)
                .then(async function (productDetails) {
                    return res.status(200).json({
                        status_code: 200,
                        message: "Product has been deleted successfully"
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

export default productController;