// NPM Modules
import * as React from 'react';

// Shared Modules
import AssetDTO from '@mayday-command/utils/dtos/Asset.dto';

// Custom Modules
import AccentLink from 'components/atoms/accent-link.atom';

/** The file to link to. */
interface AttachmentLinkProps {
    asset: Pick<AssetDTO, 'fileName' | 'id'>;
}

/** A link that opens an attached file in a new tab. */
export default class AttachmentLink extends React.Component<AttachmentLinkProps> {
    render() {
        const { asset } = this.props;

        return <AccentLink href={`${process.env.NEXT_PUBLIC_API_URL}/asset/${asset.id}`}>{asset.fileName}</AccentLink>;
    }
}
