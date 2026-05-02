const express=require("express");
require('dotenv').config();
const cors =require("cors")
const app=express();
app.set('json spaces', 2);
const port= process.env.PORT 
app.use(express.json());
app.use(cors())
const adminCtrl=require("./app/controllers/admin-controller.js")
const userCtrl = require("./app/controllers/user-controller.js")
const companyCtrl=require("./app/controllers/company-controller.js")
const siteCtrl=require("./app/controllers/site-controller.js")
const materialCtrl=require("./app/controllers/material-controller.js")
const materialLogCtrl=require("./app/controllers/materialLog-controller.js")
const subscriptionCtrl = require("./app/controllers/subscription-controller.js")
const authenticateUser=require("./app/middleware/authenticateUser.js")
const authorizeUser=require("./app/middleware/authorizeUser.js")
const upload = require("./app/middleware/upload.js");  //for image upload

const configureDB= require('./config/db.js')
configureDB();  

//public routes
app.post('/users/register',userCtrl.register)
app.post ("/users/login",userCtrl.login)


//protected routes
//admin routes 
app.get("/company/pendingList",authenticateUser,authorizeUser(["admin"]),adminCtrl.pendingList);
app.put("/company/approval/:id",authenticateUser,authorizeUser(["admin"]),adminCtrl.approveCompany);

//users routes
app.get("/user/list",authenticateUser,authorizeUser(["company","admin"]),userCtrl.list);
app.get("/users/profile",authenticateUser,userCtrl.profile);
app.get("/users/show/:id",authenticateUser,authorizeUser(["admin","company"]),userCtrl.show);
app.put("/users/update/:id",authenticateUser,authorizeUser(["user"]),userCtrl.update);
app.delete("/users/remove/:id",authenticateUser,authorizeUser(["admin","company"]),userCtrl.remove);

//company routes
app.post("/company/create",authenticateUser,authorizeUser(["company"]),companyCtrl.create)
app.get("/company/list",authenticateUser,authorizeUser(["admin"]),companyCtrl.companyList);
app.get("/company/profile",authenticateUser,companyCtrl.profile)
app.get("/company/show/:id",authenticateUser,authorizeUser(["admin"]),companyCtrl.show);
app.put("/company/update/:id",authenticateUser,authorizeUser(["company"]),companyCtrl.update);
app.delete("/company/remove/:id",authenticateUser,authorizeUser(["admin"]),companyCtrl.remove);

//site routes
app.post("/site/create",authenticateUser,authorizeUser(["company"]),siteCtrl.create);
app.get("/site/list",authenticateUser,authorizeUser(["admin","company"]),siteCtrl.list);
app.get("/site/profile",authenticateUser,siteCtrl.profile)
app.get("/site/show/:id",authenticateUser,authorizeUser(["company"]),siteCtrl.show);
app.put("/site/update/:id",authenticateUser,authorizeUser(["company"]),siteCtrl.update);
app.delete("/site/remove/:id",authenticateUser,authorizeUser(["company"]),siteCtrl.remove);
app.put("/assign/user",authenticateUser,authorizeUser(["company"]),siteCtrl.assignUser);

//material routes with Cloudinary image upload
app.post("/material/create", authenticateUser, authorizeUser(["user"]), upload.single("image"), materialCtrl.create);
app.get("/material/list",authenticateUser,authorizeUser(["user","company","admin"]),materialCtrl.list);
app.get("/material/show/:materialId",authenticateUser,authorizeUser(["user"]),materialCtrl.show);
app.put("/material/update/:materialId",authenticateUser,authorizeUser(["user"]),upload.single("image"),materialCtrl.update);
app.post("/material/restock/:materialId",authenticateUser,authorizeUser(["user"]),materialCtrl.restock);
app.post("/material/usestock/:materialId",authenticateUser,authorizeUser(["user"]),materialCtrl.usestock);
app.delete("/material/remove/:materialId",authenticateUser,authorizeUser(["user"]),materialCtrl.remove);

// materialLog routes
app.get("/materials/logs",authenticateUser,authorizeUser(["user","company","admin"]),materialLogCtrl.getLogsByMaterial );

// subscription routes
app.post("/subscription/create-order", authenticateUser, authorizeUser(["company"]), subscriptionCtrl.createOrder);
app.post("/subscription/verify-payment", authenticateUser, authorizeUser(["company"]), subscriptionCtrl.verifyPayment);
app.get("/subscription/details", authenticateUser, authorizeUser(["company"]), subscriptionCtrl.getSubscription);
app.post("/subscription/renew", authenticateUser, authorizeUser(["company"]), subscriptionCtrl.renewSubscription);


app.listen(port,()=>{
    console.log("server is running on port:",port)
});