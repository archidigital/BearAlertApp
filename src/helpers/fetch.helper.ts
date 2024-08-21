import { EnvVariables } from "../config/env-variables"

export class FetchHelper {
    private static _URL = EnvVariables._API_URL;
    private static _ACCESS_TOKEN = EnvVariables._ACCESS_TOKEN;
    private static _AUTH_TOKEN: string | null = null;

    public static set AUTH_TOKEN(authToken: string) {
        this._AUTH_TOKEN = authToken;
    }

    public static get hasAuthToken(): boolean {
        return this._AUTH_TOKEN != null;
    }

    public static async fetchJson(route: string, method: string, body?: any): Promise<any> {
        const url = this._URL + route;

        try {
            const res = await fetch(url, {
                method: method,
                body: body != null ? JSON.stringify(body) : undefined,
                headers: {
                    "Content-Type": "application/json",
                    "authorization": this._AUTH_TOKEN ?? this._ACCESS_TOKEN
                }
            });

            switch (res.status) {
                case 200: {
                    return await res.json();
                }
                case 400: {
                    return await res.json();
                }
                default: {
                    throw new Error("Unknown error - status:" + res.status)
                }
            }
        } catch (e) {
            console.log((e as Error).message);
        }
    }

    public static async fetchFormData(route: string, data: FormData): Promise<any> {
        if (!this.hasAuthToken) return;
        const url = this._URL + route;

        try {
            const res = await fetch(url, {
                method: "POST",
                headers: {
                    "Content-Type": "multipart/form-data",
                    "authorization": this._AUTH_TOKEN!
                },
                body: data
            });

            return res.json();
        } catch (e) {
            console.log((e as Error).message);
        }
    }
}