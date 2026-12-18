// NPM Modules
import { Link } from '@heroui/react';
import Head from 'next/head';
import { generateNextSeo } from 'next-seo/pages';
import React from 'react';

// Custom Modules
import LegalSection from '@/components/molecules/legal-section';
import LegalTemplate from '@/components/templates/legal.template';

/** The paragraph class for the page's text. */
const paragraphClassName = 'leading-loose mb-4 text-black';

/** The link class for the page's text. Underlined, so a link is told apart by more than color. */
const linkClassName = 'font-semibold text-black underline';

/** The website's Privacy Policy page (`/legal/privacy-policy`). */
export default class PrivacyPage extends React.Component {
    render() {
        return (
            <LegalTemplate lastUpdated='2026-12-18' title='Privacy Policy'>
                <Head>
                    {generateNextSeo({
                        canonical: `${process.env.NEXT_PUBLIC_SITE_URL}/legal/privacy-policy`,
                        description: 'What the Mayday Command website does with your information.',
                        title: 'Privacy Policy | Mayday Command'
                    })}
                </Head>
                <p className={paragraphClassName}>
                    This policy explains what the Mayday Command website at maydaycommand.com does with your
                    information. In short, the website collects nothing about you.
                </p>
                <LegalSection heading='What the website collects'>
                    <p className={paragraphClassName}>
                        Nothing. The website has no accounts, forms, advertising or analytics, and it sets no cookies.
                        It loads no scripts or fonts from other sites.
                    </p>
                </LegalSection>
                <LegalSection heading='Email you send us'>
                    <p className={paragraphClassName}>
                        If you email{' '}
                        <Link className={linkClassName} href='mailto:hello@maydaycommand.com'>
                            hello@maydaycommand.com
                        </Link>
                        , we receive your email address and what you write. We use them to answer you, and we keep them
                        for as long as we need to do that.
                    </p>
                </LegalSection>
                <LegalSection heading='Server logs'>
                    <p className={paragraphClassName}>
                        Like any website, the server that delivers this one may record standard technical details of
                        each visit, such as your IP address, the page you asked for and the time. We don&apos;t use them
                        to identify or track visitors.
                    </p>
                </LegalSection>
                <LegalSection heading='Links to other sites'>
                    <p className={paragraphClassName}>
                        The website links to sites we don&apos;t run, such as GitHub. Their own privacy policies apply
                        once you follow a link.
                    </p>
                </LegalSection>
                <LegalSection heading='Software you install'>
                    <p className={paragraphClassName}>
                        Mayday Command contains no analytics or tracking, and it doesn&apos;t send information to Carbon
                        Digital. An installation connects only to the database, mail server and file storage its owner
                        sets up, so the information in it stays with whoever runs it, not with us. If you use an
                        installation that someone else runs, ask them for its privacy policy.
                    </p>
                </LegalSection>
                <LegalSection heading='Changes to this policy'>
                    <p className={paragraphClassName}>
                        We may change this policy. The date at the top of this page shows when it last changed.
                    </p>
                </LegalSection>
                <LegalSection heading='Contact'>
                    <p className={paragraphClassName}>
                        Questions about this policy? Email{' '}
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
