// NPM Modules
import React from 'react';

/** Text only a screen reader gets, saying that the link it sits in opens a new window. Put it inside the link. */
export default class ExternalLinkNotice extends React.Component {
    render() {
        return <span className='sr-only'> (opens in a new window)</span>;
    }
}
