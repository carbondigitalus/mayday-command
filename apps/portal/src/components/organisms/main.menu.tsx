// NPM Modules
import * as React from 'react';

// Custom Modules
import BuildingIcon from 'components/atoms/icons/building.atom';
import HouseIcon from 'components/atoms/icons/house.atom';
import PortalMenu, { PortalMenuSection } from 'components/organisms/portal.menu';

/** The main portal's sections. */
const sections: PortalMenuSection[] = [
    { href: '/', icon: <HouseIcon />, isVisible: true, key: 'dashboard', label: 'Dashboard' },
    { href: '/organization', icon: <BuildingIcon />, isVisible: true, key: 'organization', label: 'Organizations' }
];

/** The sidebar of the main portal. */
export default class MainMenu extends React.Component {
    render() {
        return <PortalMenu sections={sections} />;
    }
}
