const express = require("express");
const axios = require("axios");
const cors = require("cors");

const app = express();

app.use(cors());
app.use(express.json());

const clientId = "sb-d0080c0c-65e7-4e6a-8959-33430d3660f8!b128519|xsuaa!b34447";
const clientSecret = "0ff4857a-ac2a-46f3-935b-35afd78f979b$MUMkFwzAnMFZJzVUAzjMTfSBvgDTYgSBHHizHh27NeU=";

const tokenUrl = "https://d82fd674trial.authentication.ap21.hana.ondemand.com/oauth/token";

const workflowUrl = "https://spa-api-gateway-bpi-ap-prod.cfapps.ap21.hana.ondemand.com/public/workflow/rest/v1/workflow-instances";

const definitionId = "ap21.d82fd674trial.salesordermanagementautomation.orderProcessing";

app.post("/start-workflow", async (req, res) => {
    try {
        const { customerName, orderNumber } = req.body;

        const tokenResponse = await axios.post(
            tokenUrl,
            "grant_type=client_credentials",
            {
                headers: {
                    "Content-Type": "application/x-www-form-urlencoded"
                },
                auth: {
                    username: clientId,
                    password: clientSecret
                }
            }
        );

        const accessToken = tokenResponse.data.access_token;

        const workflowResponse = await axios.post(
            workflowUrl,
            {
                definitionId: definitionId,
                context: {
                    customerName: customerName,
                    orderNumber: orderNumber
                }
            },
            {
                headers: {
                    Authorization: `Bearer ${accessToken}`,
                    "Content-Type": "application/json"
                }
            }
        );

        res.json({
            success: true,
            data: workflowResponse.data
        });

    } catch (error) {
        console.log(error.response?.data || error.message);

        res.status(500).json({
            success: false,
            message: "Workflow start failed"
        });
    }
});

app.listen(3000, () => {
    console.log("Server running on http://localhost:3000");
});