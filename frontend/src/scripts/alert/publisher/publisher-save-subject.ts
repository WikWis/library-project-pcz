import {SaveSubject} from "../save/save-subject.ts";
import type {CreatePublisherDTO} from "../../../dto/publisher/create-publisher-dto.ts";
import {PublisherService, type PublisherServiceInterface} from "../../../services/publisher-service.ts";
import type {PublisherDTO} from "../../../dto/publisher/publisher-dto.ts";

/** Handles requests to add a publisher to the catalog. */
export class PublisherSaveSubject extends SaveSubject<CreatePublisherDTO> {

    private readonly accessToken: string;

    /** Uses the access token to create publishers. */
    constructor(accessToken: string) {
        super();
        this.accessToken = accessToken;
    }

    /** Submits the publisher's name and tells observers whether the publisher was added. */
    async saveElement(element: CreatePublisherDTO): Promise<boolean> {
        const publisherService: PublisherServiceInterface = new PublisherService();
        const savedPublisher: PublisherDTO | undefined = await publisherService.Create(element, this.accessToken);

        this._isCreated = savedPublisher !== undefined
        this.notify()

        return this._isCreated;
    }

}