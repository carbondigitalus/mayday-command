// NPM Modules
import { Link } from '@heroui/react';
import Head from 'next/head';
import { generateNextSeo } from 'next-seo/pages';
import React from 'react';

// Custom Modules
import ExternalLinkNotice from '@/components/atoms/external-link-notice';
import LegalSection from '@/components/molecules/legal-section';
import LegalTemplate from '@/components/templates/legal.template';

/** Where the MIT License that covers the software is published. */
const licenseURL = 'https://github.com/carbondigitalus/mayday-command/blob/main/license.md';

/** The paragraph class for the page's text. */
const paragraphClassName = 'leading-loose mb-4 text-black';

/** The link class for the page's text. Underlined, so a link is told apart by more than color. */
const linkClassName = 'font-semibold text-black underline';

/** The website's Terms & Conditions page (`/legal/terms-conditions`). */
export default class TermsPage extends React.Component {
    render() {
        return (
            <LegalTemplate lastUpdated='2026-12-18' title='Terms & Conditions'>
                <Head>
                    {generateNextSeo({
                        canonical: `${process.env.NEXT_PUBLIC_SITE_URL}/legal/terms-conditions`,
                        description: 'The terms for using the Mayday Command website.',
                        title: 'Terms & Conditions | Mayday Command'
                    })}
                </Head>
                <p className={paragraphClassName}>
                    These terms cover your use of the Mayday Command website at maydaycommand.com. The website is run by
                    Carbon Digital. By using it, you agree to these terms. If you don&apos;t agree, please don&apos;t
                    use it.
                </p>
                <LegalSection heading='The website'>
                    <p className={paragraphClassName}>
                        The website describes Mayday Command and links to its source code, documentation and project
                        pages. What it says is general information. We try to keep it accurate, but we don&apos;t
                        promise that it&apos;s complete or current, and it may change without notice.
                    </p>
                </LegalSection>
                <LegalSection heading='The software'>
                    <p className={paragraphClassName}>
                        Mayday Command is open-source software released under the{' '}
                        <Link className={linkClassName} href={licenseURL} isExternal>
                            MIT License
                            <ExternalLinkNotice />
                        </Link>
                        . The license, not these terms, sets what you may do with the software. The software is provided
                        as is, without warranty of any kind.
                    </p>
                </LegalSection>
                <LegalSection heading='Running your own installation'>
                    <p className={paragraphClassName}>
                        Mayday Command is software you run yourself. If you install it, you are responsible for your
                        installation, for the information in it, and for any terms and privacy policy you give the
                        people who use it. These terms and our Privacy Policy don&apos;t cover an installation that
                        someone else runs.
                    </p>
                </LegalSection>
                <LegalSection heading='Links to other sites'>
                    <p className={paragraphClassName}>
                        The website links to sites we don&apos;t run, such as GitHub. We aren&apos;t responsible for
                        what they contain or how they handle your information.
                    </p>
                </LegalSection>
                <LegalSection heading='Liability'>
                    <p className={paragraphClassName}>
                        To the extent the law allows, Carbon Digital isn&apos;t liable for any loss that comes from
                        using the website.
                    </p>
                </LegalSection>
                <LegalSection heading='Changes to these terms'>
                    <p className={paragraphClassName}>
                        We may change these terms. The date at the top of this page shows when they last changed. If you
                        keep using the website after a change, you accept the new terms.
                    </p>
                </LegalSection>
                <LegalSection heading='Contact'>
                    <p className={paragraphClassName}>
                        Questions about these terms? Email{' '}
                        <Link className={linkClassName} href='mailto:hello@maydaycommand.com'>
                            hello@maydaycommand.com
                        </Link>
                        .
                    </p>
                </LegalSection>
            </LegalTemplate>
        );
    }
}
