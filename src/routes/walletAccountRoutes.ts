import { walletAccountController } from "../controllers/walletAccountController";
import { FastifyTypedInstance } from "../types";

export async function walletAccountRoutes(app: FastifyTypedInstance) {
    app.get('/account', walletAccountController.getAccountByUserId),
    app.post('/transfers', walletAccountController.transfer)
}