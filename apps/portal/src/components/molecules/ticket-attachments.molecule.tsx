// NPM Modules
import { Chip, Table, TableBody, TableCell, TableColumn, TableHeader, TableRow } from '@heroui/react';
import * as React from 'react';

// Shared Modules
import TicketMessageDTO from '@mayday-command/utils/dtos/TicketMessage.dto';

// Custom Modules
import AttachmentLink from 'components/atoms/attachment-link.atom';
import { personName } from 'utils/helpers/ticket-events';
import { formatSize, formatTime } from 'utils/helpers/ticket-format';

/** The ticket's messages, whose files are listed. */
interface AttachmentsProps {
    messageList: TicketMessageDTO[];
}

/** Every file attached to a ticket, oldest first, with who added it and when. A file on an internal note is marked as
 * one, and only staff are sent those messages. */
export default class TicketAttachments extends React.Component<AttachmentsProps> {
    render() {
        const rows = this.props.messageList.flatMap((message) =>
            (message.attachmentList ?? []).map((asset) => ({ asset, message }))
        );

        if (!rows.length) {
            return <p>This ticket has no attachments.</p>;
        }

        return (
            <Table aria-label='All attachments' classNames={{ th: 'bg-black font-bold text-safetyYellow text-sm' }}>
                <TableHeader>
                    <TableColumn>File</TableColumn>
                    <TableColumn>Size</TableColumn>
                    <TableColumn>Added by</TableColumn>
                    <TableColumn>Added on</TableColumn>
                </TableHeader>
                <TableBody>
                    {rows.map(({ asset, message }) => (
                        <TableRow key={asset.id}>
                            <TableCell>
                                <AttachmentLink asset={asset} />{' '}
                                {message.isInternal && (
                                    <Chip color='warning' size='sm' variant='flat'>
                                        Internal note
                                    </Chip>
                                )}
                            </TableCell>
                            <TableCell>{formatSize(asset.size)}</TableCell>
                            <TableCell>{personName(message.author)}</TableCell>
                            <TableCell>{formatTime(message.createdOn)}</TableCell>
                        </TableRow>
                    ))}
                </TableBody>
            </Table>
        );
    }
}
