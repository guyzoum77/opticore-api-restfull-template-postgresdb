import { Request, Response } from "opticore-express";
import { ResponseHandler, HttpStatusCode, IResponseHandlerSuccessData } from "opticore-http-response";
import { UsersService } from "../services/users.service";
import { UsersModel } from "../models/users.model";


type TUsersResponse = IResponseHandlerSuccessData | ReturnType<typeof ResponseHandler.error>;

export class UsersController {
    /** One service (and its in-memory repository) for every request, so what is created can be read back. */
    private static service: UsersService | undefined;

    static async findAll(res: Response): Promise<TUsersResponse> {
        const users: UsersModel[] = await this.usersService().findAll();

        return this.reply(res, ResponseHandler.success(
            {
                count: users.length,
                data: users
            },
            "success",
            HttpStatusCode.OK
        ));
    }

    static async findById(req: Request, res: Response): Promise<TUsersResponse> {
        const { id } = req.params;
        const user: UsersModel | null = await this.usersService().findById(id as string);
        if (!user) {
            return this.reply(res, ResponseHandler.error(`User with id "${id}" not found`, HttpStatusCode.NOT_FOUND));
        }

        return this.reply(res, ResponseHandler.success(user, "success", HttpStatusCode.OK));
    }

    static async create(req: Request, res: Response): Promise<TUsersResponse> {
        const { firstName, lastName, email } = req.body ?? {};
        if (!firstName || !lastName || !email) {
            return this.reply(res, ResponseHandler.error(
                "firstName, lastName and email are required",
                HttpStatusCode.BAD_REQUEST
            ));
        }
        const user: UsersModel = await this.usersService().create({ firstName, lastName, email });

        return this.reply(res, ResponseHandler.success(user, "created", HttpStatusCode.CREATED));
    }

    static async update(req: Request, res: Response): Promise<TUsersResponse> {
        const { id } = req.params;
        const user = await this.usersService().update(id as string, req.body ?? {});
        if (!user) {
            return this.reply(res, ResponseHandler.error(`User with id "${id}" not found`, HttpStatusCode.NOT_FOUND));
        }

        return this.reply(res, ResponseHandler.success(user, "success", HttpStatusCode.OK));
    }

    static async delete(req: Request, res: Response): Promise<TUsersResponse> {
        const { id } = req.params;
        const deleted: boolean = await this.usersService().delete(id as string);
        if (!deleted) {
            return this.reply(res, ResponseHandler.error(`User with id "${id}" not found`, HttpStatusCode.NOT_FOUND));
        }

        return this.reply(res, ResponseHandler.success(null, "deleted", HttpStatusCode.NO_CONTENT));
    }

    /**
     * opticore-router sends what a handler returns with res.json(), which keeps the status already set on the
     * response (200 by default) and ignores the envelope's statusCode: set it as the real HTTP status first.
     */
    private static reply(res: Response, body: TUsersResponse): TUsersResponse {
        res.status(body.statusCode);

        return body;
    }

    private static usersService(): UsersService {
        this.service ??= new UsersService();

        return this.service;
    }
}
