/** Name change for an existing publisher. */
export interface UpdatePublisherDTO {
    /** Identifier of the publisher to update. */
    publisherId: number;
    /** Name of the publishing house. */
    name: string;
}