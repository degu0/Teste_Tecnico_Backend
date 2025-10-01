import { FastifyTypedInstance } from "../types";
import { usersController } from "../controllers/usersController";

export async function userRoutes(app: FastifyTypedInstance) {
    app.post('/login', usersController.login)
    app.get('/users', usersController.getAllUsers),
    app.post('/users', usersController.createdUser)
}