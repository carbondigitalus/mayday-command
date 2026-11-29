// NPM Modules
import { Button, Card, CardBody, CardHeader, Image, Link } from '@heroui/react';
import axios from 'axios';
import * as React from 'react';

// Custom Modules
import { PortalTemplate } from 'components/templates';
import OrganizationContext from 'utils/context/organization.context';
import BusinessDTO from '@mayday-command/utils/dtos/Business.dto';

interface PageState {
    businessList: BusinessDTO[];
}

/** `PortalTemplate` only provides `OrganizationContext` to its own
 * `children` — it does not extend upward to the page that renders it. This
 * content is passed as those children (not the page component itself) so
 * it's actually inside the provider and can read the selected organization. */
class BusinessArchiveContent extends React.Component<any, PageState> {
    static contextType = OrganizationContext;
    declare context: React.ContextType<typeof OrganizationContext>;

    constructor(props: any) {
        super(props);

        this.state = {
            businessList: []
        };
    }

    componentDidMount(): void {
        this.onLoadBusinessListRetrieve();
    }

    private async onLoadBusinessListRetrieve() {
        const organizationID = this.context.organization?.id;
        if (!organizationID) {
            return;
        }

        return await axios({
            method: 'get',
            url: `${process.env.NEXT_PUBLIC_API_URL}/business/organization/${organizationID}`,
            withCredentials: true
        })
            .then((res) => {
                this.setState({ businessList: res.data.data ?? [] });
            })
            .catch((error) => {
                console.log('Error Received:\n', error);
            });
    }

    private logoCheck(item: BusinessDTO) {
        if (item.logo === null) {
            return `${process.env.NEXT_PUBLIC_STORAGE_URL_UPLOADS}/default-cover.jpg`;
        }
        return `${process.env.NEXT_PUBLIC_STORAGE_URL_UPLOADS}/${item.logo}`;
    }

    render() {
        return (
            <>
                <div className='flex justify-between w-3/4'>
                    <h1 className='font-bold m-10 text-3xl text-greenDarkest'>Business</h1>
                    <Button className='bg-greenDarkest font-bold m-10 p-6 text-lg uppercase'>
                        <Link className='text-sandLight' href='/business/create'>
                            Add Business
                        </Link>
                    </Button>
                </div>
                <div className='flex flex-wrap'>
                    {this.state.businessList.map((item: BusinessDTO) => {
                        return (
                            <Link href={`/business/${item.id}`} key={`business-${item.id}`}>
                                <Card className='bg-greenDarkest min-h-80 m-3 py-4 w-xs'>
                                    <CardHeader className='align-top flex-col items-center pb-0 pt-2 px-4'>
                                        <Image
                                            alt={item.name}
                                            className='border-2 border-solid border-white object-cover rounded-xl'
                                            src={this.logoCheck(item)}
                                            width={250}
                                        />
                                    </CardHeader>
                                    <CardBody className='py-2'>
                                        <h3 className='font-bold text-center text-sandLight text-xl'>{item.name}</h3>
                                    </CardBody>
                                </Card>
                            </Link>
                        );
                    })}
                </div>
            </>
        );
    }
}

export default class BusinessArchivePage extends React.Component {
    render() {
        return (
            <PortalTemplate pageTitle='Business'>
                <BusinessArchiveContent />
            </PortalTemplate>
        );
    }
}
