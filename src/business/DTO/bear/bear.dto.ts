export type BearDto = {
    uid: string;
    description: string;
    votes: {
        up: number;
        down: number;
    }
    location: {
        lat: number;
        lng: number;
    },
    spottedAt: string; // JSON date
    addedBy: {
        name: string,
        reputation: string
    },
    hasSource: boolean;
};

export type CreateBearDto = {
    description: string;
    location: {
        lat: number;
        lng: number;
    },
    dateTime: number;
    hasSource: boolean;
};