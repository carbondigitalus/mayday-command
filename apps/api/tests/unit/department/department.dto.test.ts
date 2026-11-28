// NPM Modules
import { ValidationPipe } from '@nestjs/common';

// Custom Modules
import DepartmentCreateDTO from 'src/department/dto/create.dto';
import DepartmentMemberDTO from 'src/department/dto/member.dto';
import DepartmentUpdateDTO from 'src/department/dto/update.dto';

/** The same validation the app applies to every request body. */
const pipe = new ValidationPipe({ whitelist: true });

describe('DepartmentCreateDTO', () => {
    it('keeps the name and code, and strips anything else', async () => {
        const body: unknown = await pipe.transform(
            { accountList: ['acc-1'], code: 'it-support', id: 'dept-2', isActive: false, name: 'IT Support' },
            { metatype: DepartmentCreateDTO, type: 'body' }
        );

        expect(body).toEqual({ code: 'it-support', name: 'IT Support' });
    });

    it.each([
        ['capital letters', 'Buildings'],
        ['a space', 'it support'],
        ['brackets', '[buildings]'],
        ['a colon', 'dept:buildings'],
        ['a double hyphen', 'it--support'],
        ['a leading hyphen', '-buildings'],
        ['a trailing hyphen', 'buildings-']
    ])('refuses a code with %s (400)', async (_name, code) => {
        await expect(
            pipe.transform({ code, name: 'Buildings' }, { metatype: DepartmentCreateDTO, type: 'body' })
        ).rejects.toThrow();
    });

    it('requires a name (400)', async () => {
        await expect(
            pipe.transform({ code: 'buildings', name: '' }, { metatype: DepartmentCreateDTO, type: 'body' })
        ).rejects.toThrow();
    });
});

describe('DepartmentUpdateDTO', () => {
    it('keeps the name, code and active state, and strips id and members', async () => {
        const body: unknown = await pipe.transform(
            { accountList: ['acc-1'], code: 'buildings', id: 'dept-2', isActive: false, name: 'Buildings' },
            { metatype: DepartmentUpdateDTO, type: 'body' }
        );

        expect(body).toEqual({ code: 'buildings', isActive: false, name: 'Buildings' });
    });

    it('checks the code format on update too (400)', async () => {
        await expect(
            pipe.transform({ code: 'Not A Code' }, { metatype: DepartmentUpdateDTO, type: 'body' })
        ).rejects.toThrow();
    });
});

describe('DepartmentMemberDTO', () => {
    it('requires an account ID that is a UUID (400)', async () => {
        await expect(
            pipe.transform({ accountID: 'acc-1' }, { metatype: DepartmentMemberDTO, type: 'body' })
        ).rejects.toThrow();
    });
});
