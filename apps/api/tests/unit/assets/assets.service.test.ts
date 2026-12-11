// NPM Modules
import {
    BadRequestException,
    NotFoundException,
    PayloadTooLargeException,
    UnsupportedMediaTypeException
} from '@nestjs/common';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Test, TestingModule } from '@nestjs/testing';
import sharp from 'sharp';

// Shared Modules
import AccountRole from '@mayday-command/utils/enums/AccountRole.enum';

// Custom Modules
import AssetsService from 'src/assets/assets.service';
import StorageService from 'src/assets/storage.service';
import Account from 'src/database/account.entity';
import Asset from 'src/database/asset.entity';
import Membership from 'src/database/membership.entity';
import Organization from 'src/database/organization.entity';
import TicketMessage from 'src/database/ticket-message.entity';
import LoggerService from 'src/logger/logger.service';

describe('AssetsService', () => {
    let service: AssetsService;
    let membershipRepository: { findOne: jest.Mock };
    let assetRepository: { create: jest.Mock; delete: jest.Mock; findOne: jest.Mock; save: jest.Mock };
    let organizationRepository: { findOne: jest.Mock };
    let storageService: { delete: jest.Mock; getSignedDownloadURL: jest.Mock; upload: jest.Mock };
    let ticketMessageRepository: { findOne: jest.Mock };

    const uploadedBy = { id: 'acc-1' } as Account;

    const multerFile = (buffer: Buffer, originalname = 'logo.png'): Express.Multer.File =>
        ({ buffer, originalname, size: buffer.length }) as Express.Multer.File;

    const image = (format: 'jpeg' | 'png', width = 40, height = 20) =>
        sharp({ create: { background: 'blue', channels: 3, height, width } })
            .toFormat(format)
            .toBuffer();

    beforeEach(async () => {
        assetRepository = {
            create: jest.fn((data: Partial<Asset>) => data),
            delete: jest.fn(),
            findOne: jest.fn(),
            save: jest.fn((data: Partial<Asset>) => Promise.resolve({ id: 'asset-1', ...data }))
        };
        membershipRepository = { findOne: jest.fn().mockResolvedValue(null) };
        organizationRepository = { findOne: jest.fn().mockResolvedValue(null) };
        ticketMessageRepository = { findOne: jest.fn().mockResolvedValue(null) };
        storageService = {
            delete: jest.fn(),
            getSignedDownloadURL: jest.fn().mockResolvedValue('https://signed.example/assets/abc'),
            upload: jest.fn()
        };

        const module: TestingModule = await Test.createTestingModule({
            providers: [
                AssetsService,
                { provide: getRepositoryToken(Membership), useValue: membershipRepository },
                { provide: getRepositoryToken(Asset), useValue: assetRepository },
                { provide: getRepositoryToken(Organization), useValue: organizationRepository },
                { provide: getRepositoryToken(TicketMessage), useValue: ticketMessageRepository },
                { provide: LoggerService, useValue: { debug: jest.fn(), warn: jest.fn() } },
                { provide: StorageService, useValue: storageService }
            ]
        }).compile();

        service = module.get(AssetsService);
    });

    describe('upload with the logo rules', () => {
        it('stores the logo as a PNG under a new key, and records the asset', async () => {
            const result = await service.upload(multerFile(await image('jpeg')), AssetsService.logoRules, uploadedBy);

            const [storageKey, bytes, contentType] = storageService.upload.mock.calls[0] as [string, Buffer, string];
            expect(storageKey).toMatch(/^assets\/[0-9a-f-]{36}$/);
            expect(contentType).toBe('image/png');
            await expect(sharp(bytes).metadata()).resolves.toMatchObject({ format: 'png' });
            expect(assetRepository.create).toHaveBeenCalledWith({
                contentType: 'image/png',
                fileName: 'logo.png',
                size: bytes.length,
                storageKey,
                uploadedBy
            });
            expect(result).toMatchObject({ id: 'asset-1', storageKey });
        });

        it('fits a wide logo inside 800 by 800 without cropping, keeping its shape', async () => {
            await service.upload(multerFile(await image('png', 1600, 400)), AssetsService.logoRules, uploadedBy);

            const [, bytes] = storageService.upload.mock.calls[0] as [string, Buffer];
            await expect(sharp(bytes).metadata()).resolves.toMatchObject({ height: 200, width: 800 });
        });

        it('fits a tall logo inside 800 by 800 the same way', async () => {
            await service.upload(multerFile(await image('png', 500, 1000)), AssetsService.logoRules, uploadedBy);

            const [, bytes] = storageService.upload.mock.calls[0] as [string, Buffer];
            await expect(sharp(bytes).metadata()).resolves.toMatchObject({ height: 800, width: 400 });
        });

        it('enlarges a logo smaller than 800 by 800 to fill the box, keeping its shape', async () => {
            await service.upload(multerFile(await image('png', 120, 60)), AssetsService.logoRules, uploadedBy);

            const [, bytes] = storageService.upload.mock.calls[0] as [string, Buffer];
            await expect(sharp(bytes).metadata()).resolves.toMatchObject({ height: 400, width: 800 });
        });

        it('refuses a missing file (400)', async () => {
            await expect(service.upload(undefined, AssetsService.logoRules, uploadedBy)).rejects.toThrow(
                BadRequestException
            );
        });

        it('refuses a logo over 2 MB (413) before reading it', async () => {
            const tooBig = { ...multerFile(await image('png')), size: 2 * 1024 * 1024 + 1 };

            await expect(service.upload(tooBig, AssetsService.logoRules, uploadedBy)).rejects.toThrow(
                new PayloadTooLargeException('Files can be up to 2 MB.')
            );
            expect(storageService.upload).not.toHaveBeenCalled();
        });

        it('refuses a file whose contents are not an allowed image, whatever its name says (415)', async () => {
            const disguised = multerFile(Buffer.from('%PDF-1.7 not an image'), 'logo.png');

            await expect(service.upload(disguised, AssetsService.logoRules, uploadedBy)).rejects.toThrow(
                UnsupportedMediaTypeException
            );
            expect(storageService.upload).not.toHaveBeenCalled();
        });

        it('deletes the stored bytes again if recording the asset fails', async () => {
            assetRepository.save.mockRejectedValue(new Error('database down'));

            await expect(
                service.upload(multerFile(await image('png')), AssetsService.logoRules, uploadedBy)
            ).rejects.toThrow('database down');

            const [storageKey] = storageService.upload.mock.calls[0] as [string];
            expect(storageService.delete).toHaveBeenCalledWith(storageKey);
        });
    });

    describe('upload without a transform', () => {
        it('stores the original bytes with their detected type', async () => {
            const pdf = Buffer.from('%PDF-1.7 a document');

            await service.upload(
                multerFile(pdf, 'report.pdf'),
                { allowedContentTypes: ['application/pdf'], maxBytes: 5 * 1024 * 1024 },
                uploadedBy
            );

            expect(storageService.upload).toHaveBeenCalledWith(expect.any(String), pdf, 'application/pdf');
        });
    });

    describe('upload with the attachment rules', () => {
        it.each([
            ['a text file', Buffer.from('Water leak in unit 4B'), 'notes.txt', 'text/plain'],
            ['a JSON file', Buffer.from('{"unit": "4B"}'), 'export.json', 'application/json'],
            ['a PDF', Buffer.from('%PDF-1.7 a document'), 'invoice.pdf', 'application/pdf']
        ])('stores %s as uploaded, with its detected type', async (_name, bytes, fileName, contentType) => {
            await service.upload(multerFile(bytes, fileName), AssetsService.attachmentRules, uploadedBy);

            expect(storageService.upload).toHaveBeenCalledWith(expect.any(String), bytes, contentType);
        });

        it('refuses a type that is not allowed for attachments (415)', async () => {
            const webp = await sharp({ create: { background: 'blue', channels: 3, height: 4, width: 4 } })
                .webp()
                .toBuffer();

            await expect(
                service.upload(multerFile(webp, 'photo.webp'), AssetsService.attachmentRules, uploadedBy)
            ).rejects.toThrow(UnsupportedMediaTypeException);
        });

        it('refuses an attachment over 5 MB (413)', async () => {
            const file = { buffer: Buffer.from('x'), originalname: 'big.txt', size: 5 * 1024 * 1024 + 1 };

            await expect(
                service.upload(file as Express.Multer.File, AssetsService.attachmentRules, uploadedBy)
            ).rejects.toThrow(PayloadTooLargeException);
        });
    });

    describe('delete', () => {
        it('removes the stored bytes, then the row', async () => {
            await service.delete({ id: 'asset-1', storageKey: 'assets/abc' } as Asset);

            expect(storageService.delete).toHaveBeenCalledWith('assets/abc');
            expect(assetRepository.delete).toHaveBeenCalledWith('asset-1');
            expect(storageService.delete.mock.invocationCallOrder[0]).toBeLessThan(
                assetRepository.delete.mock.invocationCallOrder[0]
            );
        });
    });

    describe('getDownloadURL', () => {
        const asset = { id: 'asset-1', fileName: 'logo.png', storageKey: 'assets/abc' } as Asset;
        const member = { id: 'acc-1', role: null } as Account;

        /** Makes the signed-in account a member of the organization with `role` there. */
        const joinAs = (role: AccountRole) => membershipRepository.findOne.mockResolvedValue({ role });

        beforeEach(() => {
            assetRepository.findOne.mockResolvedValue(asset);
        });

        it.each([AccountRole.PlatformAdmin, AccountRole.PlatformAgent])(
            'gives a %s a signed link to any asset',
            async (role) => {
                const url = await service.getDownloadURL('asset-1', { id: 'staff-1', role } as Account);

                expect(storageService.getSignedDownloadURL).toHaveBeenCalledWith('assets/abc', 'logo.png');
                expect(organizationRepository.findOne).not.toHaveBeenCalled();
                expect(url).toBe('https://signed.example/assets/abc');
            }
        );

        it('gives a member of the organization a signed link to its logo', async () => {
            organizationRepository.findOne.mockResolvedValue({ id: 'org-1' });
            joinAs(AccountRole.OrganizationMember);

            await expect(service.getDownloadURL('asset-1', member)).resolves.toBe('https://signed.example/assets/abc');
            expect(organizationRepository.findOne).toHaveBeenCalledWith({
                select: { id: true },
                where: { logo: { id: 'asset-1' } }
            });
            expect(membershipRepository.findOne).toHaveBeenCalledWith({
                where: { account: { id: 'acc-1' }, organization: { id: 'org-1' } }
            });
        });

        it("refuses another organization's logo with the same 404 as a missing file", async () => {
            organizationRepository.findOne.mockResolvedValue({ id: 'org-2' });

            await expect(service.getDownloadURL('asset-1', member)).rejects.toThrow(
                new NotFoundException('File not found.')
            );
            expect(storageService.getSignedDownloadURL).not.toHaveBeenCalled();
        });

        it('refuses an asset nothing uses to anyone but platform staff', async () => {
            await expect(service.getDownloadURL('asset-1', member)).rejects.toThrow(NotFoundException);
        });

        it('refuses an account in no organization', async () => {
            organizationRepository.findOne.mockResolvedValue({ id: 'org-1' });

            await expect(service.getDownloadURL('asset-1', { id: 'acc-9', role: null } as Account)).rejects.toThrow(
                NotFoundException
            );
        });

        describe('ticket attachments', () => {
            const ticketMessage = (isInternal: boolean) => ({
                isInternal,
                ticket: { id: 'ticket-1', organization: { id: 'org-1' }, requester: { id: 'acc-1' } }
            });

            it('gives the requester a signed link to an attachment on their ticket', async () => {
                ticketMessageRepository.findOne.mockResolvedValue(ticketMessage(false));
                joinAs(AccountRole.OrganizationMember);

                await expect(service.getDownloadURL('asset-1', member)).resolves.toBe(
                    'https://signed.example/assets/abc'
                );
                expect(ticketMessageRepository.findOne).toHaveBeenCalledWith({
                    relations: { ticket: { organization: true, requester: true } },
                    where: { attachmentList: { id: 'asset-1' } }
                });
                expect(membershipRepository.findOne).toHaveBeenCalledWith({
                    where: { account: { id: 'acc-1' }, organization: { id: 'org-1' } }
                });
            });

            it("gives an organization admin a signed link to an attachment on any of the organization's tickets", async () => {
                ticketMessageRepository.findOne.mockResolvedValue(ticketMessage(false));
                joinAs(AccountRole.OrganizationAdmin);
                const admin = { id: 'admin-1', role: null } as Account;

                await expect(service.getDownloadURL('asset-1', admin)).resolves.toBe(
                    'https://signed.example/assets/abc'
                );
            });

            it("refuses an organization member an attachment on someone else's ticket", async () => {
                ticketMessageRepository.findOne.mockResolvedValue(ticketMessage(false));
                joinAs(AccountRole.OrganizationMember);
                const otherMember = { id: 'acc-2', role: null } as Account;

                await expect(service.getDownloadURL('asset-1', otherMember)).rejects.toThrow(NotFoundException);
            });

            it("refuses the requester once they no longer belong to the ticket's organization", async () => {
                ticketMessageRepository.findOne.mockResolvedValue(ticketMessage(false));

                await expect(service.getDownloadURL('asset-1', member)).rejects.toThrow(NotFoundException);
            });

            it('refuses an attachment on an internal note to everyone but platform staff', async () => {
                ticketMessageRepository.findOne.mockResolvedValue(ticketMessage(true));
                joinAs(AccountRole.OrganizationAdmin);
                const admin = { id: 'admin-1', role: null } as Account;

                await expect(service.getDownloadURL('asset-1', admin)).rejects.toThrow(NotFoundException);
                await expect(
                    service.getDownloadURL('asset-1', { id: 'staff-1', role: AccountRole.PlatformAgent } as Account)
                ).resolves.toBe('https://signed.example/assets/abc');
            });
        });

        it('returns 404 for an asset that does not exist', async () => {
            assetRepository.findOne.mockResolvedValue(null);

            await expect(service.getDownloadURL('asset-9', member)).rejects.toThrow(NotFoundException);
        });
    });
});
