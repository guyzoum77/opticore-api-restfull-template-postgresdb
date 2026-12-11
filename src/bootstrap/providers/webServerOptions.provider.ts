import { LocalLanguageLoader, loggerConfig, YamlParsing } from "opticore-webapp-core";
import { express } from "opticore-express";
import { envPath, TWebServerOptions } from "opticore-webapp";
import { getEnvironmentValue, IEnvVariables } from "opticore-env-access";
import { ILoggerConfig, LoggerCore } from "opticore-logger";


/**
 * The WebServer's options: the environment values, the project's translations loaded, the CORS policy read from its
 * YAML file (origin, methods, allowedHeaders, exposedHeaders, credentials, maxAge, preflightContinue,
 * optionsSuccessStatus) and the hot reload settings (HMR_ENABLED in config/env/.env turns it on).
 */
export const webServerOptions = (): TWebServerOptions => {
    const environment: IEnvVariables = getEnvironmentValue(envPath);
    // unset values are undefined (opticore-env-access 1.0.32): "" makes the start report the missing DEFAULT_LOCAL_LANG
    const localLanguage: string = environment.defaultLocal ?? "";
    const yamlParsing: YamlParsing = new YamlParsing(localLanguage, envPath);
    new LocalLanguageLoader(localLanguage, yamlParsing.absolutPath()).load();

    return {
        app: express(),
        corsOriginOptions: yamlParsing.readFile(environment.corsOptions ?? "config/cors/corsOptions.yaml"),
        environmentPath: envPath,
        localLanguage,
        loggerConfig: new LoggerCore(loggerConfig(envPath) as ILoggerConfig),
        hotReload: {
            rootDir: environment.rootDir,
            watchExtensions: environment.watchExtensions,
            ignore: environment.ignore,
            debounceMs: environment.debounceMs,
        },
    };
};
