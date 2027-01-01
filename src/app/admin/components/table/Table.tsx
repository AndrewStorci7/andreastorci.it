import TableContent from './TableContent';
import TableHeader from './TableHeader';
import { styles } from './style/style';
import React from 'react';
import { VoicesProps } from './types';
import { PossibleContent } from '@/types';

interface TableProps {
    settings: VoicesProps[],
    contents: PossibleContent
}

export default function Table({ settings, contents }: TableProps) {
    return (
        <>
            <div style={styles.tableContainer}>
                <TableHeader voices={settings} />
                <TableContent content={contents} />
            </div>
        </>
    )
}
