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
};

export type CreateBearDto = {
    description: string;
    location: {
        lat: number;
        lng: number;
    },
    dateTime: number;
    userUid: string;
};