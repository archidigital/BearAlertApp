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
    addedAt: string; // JSON date
};

export type CreateBearDto = {
    description: string;
    location: {
        lat: number;
        lng: number;
    }
};