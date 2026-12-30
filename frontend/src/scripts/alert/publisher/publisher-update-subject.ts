import {SaveSubject} from "../save/save-subject.ts";
import type {UpdatePublisherDTO} from "../../../dto/publisher/update-publisher-dto.ts";
import {PublisherService, type PublisherServiceInterface} from "../../../services/publisher-service.ts";
import type {PublisherDTO} from "../../../dto/publisher/publisher-dto.ts";

/** Handles changes to a publisher's name. */
export class PublisherUpdateSubject extends SaveSubject<UpdatePublisherDTO> {

    private readonly publisherService: PublisherServiceInterface = new PublisherService();

    private readonly accessToken: string;

    /** Uses the access token to update publishers. */
    constructor(accessToken: string) {
        super();
        this.accessToken = accessToken;
    }

    /** Updates the publisher identified by `publisherId` and reports the result to observers. */
    async saveElement(element: UpdatePublisherDTO): Promise<boolean> {
        const savedPublisher: PublisherDTO | undefined = await this.publisherService.Update(element.publisherId, element, this.accessToken);

        this._isCreated = savedPublisher !== undefined
        this.notify()

        return this._isCreated;
    }

}