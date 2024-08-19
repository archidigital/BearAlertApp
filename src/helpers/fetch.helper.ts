import { EnvVariables } from "../config/env-variables"

export class FetchHelper {
    private static _URL = EnvVariables._API_URL;
    private static _ACCESS_TOKEN = EnvVariables._ACCESS_TOKEN;
    public static async fetchJson(route: string, method: string, body?: any): Promise<any> {
        const url = this._URL + route;
        try {
            const res = await fetch(url, {
                method: method,
                body: body != null ? JSON.stringify(body) : undefined,
                headers: {
                    "Content-Type": "application/json",
                    "authorization": this._ACCESS_TOKEN
                }
            });

            switch (res.status) {
                case 200: {
                    return await res.json();
                }
                case 400: {
                    return await res.json();
                }
                default: throw new Error("Unknown error - status:" + res.status)
            }
        } catch (e) {
            console.log((e as Error).message);
        }
    }
}