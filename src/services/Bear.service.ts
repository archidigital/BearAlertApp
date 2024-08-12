import { BearDto, CreateBearDto } from "../business/DTO/bear/bear.dto";
import { FetchHelper } from "../helpers/fetch.helper";

const listMock: BearDto[] = [
    {
        addedAt: new Date().toJSON(),
        description: "Vazut urs la test", location: {
            lat: 45.9432,
            lng: 24.9668
        },
        uid: "key-1",
        votes: {
            up: 1,
            down: 0
        }
    },
    {
        addedAt: new Date().toJSON(),
        description: "Vazut urs la test", location: {
            lat: 45.8432,
            lng: 24.8668
        },
        uid: "key-2",
        votes: {
            up: 1,
            down: 0
        }
    }
];

export class BearService {
    private static _ROUTE = "/bears"

    public static async list(): Promise<BearDto[]> {
        return await FetchHelper.fetchJson(this._ROUTE + "/list", "POST");
    }

    public static async create(body: CreateBearDto): Promise<BearDto> {
        return await FetchHelper.fetchJson(this._ROUTE, "POST", body);
    }
}