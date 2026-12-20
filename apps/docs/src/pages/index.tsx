// NPM Modules
import Link from '@docusaurus/Link';
import useDocusaurusContext from '@docusaurus/useDocusaurusContext';
import Layout from '@theme/Layout';
import clsx from 'clsx';
import React from 'react';

// Custom Modules
import styles from './index.module.scss';

/** One card in the home page's feature row. */
interface Feature {
    description: string;
    title: string;
    to?: string;
}

/** What the home page highlights. Each card gets a link to its section when that section is written. */
const features: Feature[] = [
    {
        description:
            'Statuses, priorities and types, assignment to teams and people, ticket tags, internal notes and attachments. Resolved and pending tickets close on their own, and closed ones lock.',
        title: 'Tickets',
        to: '/docs/tickets/lifecycle'
    },
    {
        description:
            'Customers belong to organizations. Organization admins manage their members and invitations, and platform admins and agents run the help desk.',
        title: 'Organizations'
    },
    {
        description:
            'Requesters and assignees are emailed when a ticket opens, gets a reply or changes status. Sign-in, verification and password emails are included.',
        title: 'Email'
    },
    {
        description: 'A REST API, with an OpenAPI description of every route.',
        title: 'API'
    }
];

/** The home page's title, tagline and link into the docs. */
function HomepageHeader(): React.JSX.Element {
    const { siteConfig } = useDocusaurusContext();

    return (
        <header id='home-hero' className={styles.hero}>
            <div className='container'>
                <h1 className='hero__title'>{siteConfig.title}</h1>
                <p className='hero__subtitle'>{siteConfig.tagline}</p>
                <div id='home-actions' className={styles.buttons}>
                    <Link className={clsx('button', 'button--lg', styles.heroButton)} to='/docs/intro'>
                        Read the docs
                    </Link>
                </div>
            </div>
        </header>
    );
}

/** The row of cards under the header. */
function HomepageFeatures(): React.JSX.Element {
    return (
        <section id='home-features' className={styles.features}>
            <div className='container'>
                <div className='row'>
                    {features.map(({ description, title, to }) => (
                        <div key={title} className='col col--3 margin-bottom--lg'>
                            <div className={clsx('card', styles.featureCard)}>
                                <div className='card__header'>
                                    <h2>{to ? <Link to={to}>{title}</Link> : title}</h2>
                                </div>
                                <div className='card__body'>
                                    <p>{description}</p>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
}

/** The docs home page. */
export default function Home(): React.JSX.Element {
    const { siteConfig } = useDocusaurusContext();

    return (
        <Layout description={siteConfig.tagline} title='Docs Home'>
            <HomepageHeader />
            <main id='home-main'>
                <HomepageFeatures />
            </main>
        </Layout>
    );
}
