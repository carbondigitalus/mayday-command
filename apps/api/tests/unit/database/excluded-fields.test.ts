// NPM Modules
import { DECORATORS } from '@nestjs/swagger';
import { instanceToPlain } from 'class-transformer';
import { getMetadataArgsStorage } from 'typeorm';
import 'reflect-metadata';

// Custom Modules
import Account from 'src/database/account.entity';
import Asset from 'src/database/asset.entity';
import MFAChallenge from 'src/database/mfa-challenge.entity';

/** The entities that are returned to clients, with the name each is reported under. */
const entities: [string, new () => object][] = [
    ['Account', Account],
    ['Asset', Asset],
    ['MFAChallenge', MFAChallenge]
];

describe.each(entities)('%s', (_name, Entity) => {
    const properties = getMetadataArgsStorage()
        .filterColumns(Entity)
        .map(({ propertyName }) => propertyName);

    /** The columns the serializer leaves out of a response: every column set, then whichever isn't in the output. */
    const excluded = (() => {
        const instance = Object.fromEntries(properties.map((property) => [property, 'value']));
        const shown = Object.keys(instanceToPlain(Object.assign(new Entity(), instance)));

        return properties.filter((property) => !shown.includes(property));
    })();

    it('excludes at least one column from responses', () => {
        expect(excluded.length).toBeGreaterThan(0);
    });

    it('hides from the API docs exactly the columns the serializer excludes', () => {
        const hidden = properties.filter(
            (property) => Reflect.getMetadata(DECORATORS.API_MODEL_PROPERTY_HIDDEN, Entity.prototype, property) === true
        );

        expect(hidden.sort()).toEqual([...excluded].sort());
    });
});
