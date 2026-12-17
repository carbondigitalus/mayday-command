// NPM Modules
import useDocusaurusContext from '@docusaurus/useDocusaurusContext';
import Link from '@docusaurus/Link';
import Layout from '@theme/Layout';
import React from 'react';

// Custom Modules
import styles from './index.module.scss';

/** The home page's title, tagline and link into the docs. */
function HomepageHeader(): React.JSX.Element {
    const { siteConfig } = useDocusaurusContext();

    return (
        <header id='home-hero' className={styles.hero}>
            <div className='container'>
                <h1 className='hero__title'>{siteConfig.title}</h1>
                <p className='hero__subtitle'>{siteConfig.tagline}</p>
                <div id='home-actions' className={styles.buttons}>
                    <Link className='button button--primary button--lg' to='/docs/intro'>
                        Read the docs
                    </Link>
                </div>
            </div>
        </header>
    );
}

/** The docs home page. */
export default function Home(): React.JSX.Element {
    const { siteConfig } = useDocusaurusContext();

    return (
        <Layout description={siteConfig.tagline} title='Docs Home'>
            <HomepageHeader />
            <main id='home-main' />
        </Layout>
    );
}
