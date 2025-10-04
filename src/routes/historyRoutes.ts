import { historyController } from "../controllers/historyController";
import { FastifyTypedInstance } from "../types";

export async function historyRoutes(app: FastifyTypedInstance) {
    app.get("/history", historyController.getHistoriesByAccountId)
}