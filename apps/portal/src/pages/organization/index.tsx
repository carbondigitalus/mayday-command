// NPM Modules
import { Button, Card, CardBody, Link } from '@heroui/react';
import * as React from 'react';

// Shared Modules
import OrganizationDTO from '@mayday-command/utils/dtos/Organization.dto';

// Custom Modules
import { PortalTemplate } from 'components/templates';
import AccountContext from 'utils/context/account.context';
import OrganizationContext from 'utils/context/organization.context';
import { getAccessibleOrganizations } from 'utils/access/getAccessibleOrganizations';
import { getOrganizationLogoURL } from 'utils/organization/getOrganizationLogoURL';

export default class OrganizationArchivePage extends React.Component {
    static contextType = AccountContext;

    constructor(props: any) {
        super(props);
    }

    render() {
        return (
            <PortalTemplate pageTitle='Organizations'>
                <div className='flex flex-wrap justify-between lg:w-3/4'>
                    <h1 className='font-bold lg:m-10 m-4 text-3xl text-greenDarkest'>Organizations</h1>
                    <OrganizationContext.Consumer>
                        {({ openCreateOrganizationModal }) => (
                            <Button
                                className='bg-greenDarkest font-bold lg:m-10 m-4 p-6 text-lg uppercase text-sandLight'
                                onPress={openCreateOrganizationModal}
                            >
                                Add Organization
                            </Button>
                        )}
                    </OrganizationContext.Consumer>
                </div>
                <div className='flex flex-wrap'>
                    <AccountContext.Consumer>
                        {(context) =>
                            getAccessibleOrganizations(context).map((item: OrganizationDTO) => (
                                <Link
                                    className='block max-w-xs w-full'
                                    href={`/organization/${item.id}`}
                                    key={`organization-${item.id}`}
                                >
                                    <Card className='bg-greenDarkest min-h-40 justify-center m-3 py-4'>
                                        <CardBody className='gap-3 items-center py-2'>
                                            <img
                                                alt={`${item.name} Logo`}
                                                className='bg-white h-auto rounded-lg w-full'
                                                loading='lazy'
                                                src={getOrganizationLogoURL(item)}
                                            />
                                            <h2 className='font-bold text-center text-sandLight text-xl'>
                                                {item.name}
                                            </h2>
                                        </CardBody>
                                    </Card>
                                </Link>
                            ))
                        }
                    </AccountContext.Consumer>
                </div>
            </PortalTemplate>
        );
    }
}
