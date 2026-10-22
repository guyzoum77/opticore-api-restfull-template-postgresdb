import { IWebServerContext } from "opticore-webapp";
import { PostgresCore } from "opticore-postgres";


/**
 * The PostgreSQL connection, opened and checked (`select 1`) once the server listens, on the DATA_BASE_NAME database:
 * success or failure is logged, a failure does not stop the server.
 */
export const connectPostgres = ({ environment }: IWebServerContext): PostgresCore => {
    const postgres: PostgresCore = new PostgresCore(
        environment.dataBaseUser,
        environment.dataBasePassword,
        environment.dataBaseHost,
        Number.parseInt(environment.dataBasePort),
        environment.defaultLocal,
        environment.dataBaseName
    );
    postgres.connection();

    return postgres;
};
