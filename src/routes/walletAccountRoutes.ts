import { walletAccountController } from "../controllers/walletAccountController";
import { FastifyTypedInstance } from "../types";


export async function walletAccountRoutes(app: FastifyTypedInstance) {
    app.get('/account', walletAccountController.getAllAccounts),
    app.get('/accountbyid', walletAccountController.getAccountByUserId),
    app.post('/transfer', walletAccountController.moneyTransfer)
}