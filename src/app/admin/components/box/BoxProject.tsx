import React from 'react';
import { VoicesProps } from '../table/types';
import { PossibleContent, Project } from '@ctypes';
import "@astyle/boxStyle.css"
import Image from 'next/image';

interface BoxProps {
    settings: VoicesProps[];
    contents: Project[]
}

const Box = ({ settings, contents }: BoxProps) => {

    const renderContent = () => {
        if (!contents || !Array.isArray(contents)) {
            return <p>Nessun contenuto</p>
        }

        return contents.map((elem: Project, i: number) => {
            if (!elem || !Array.isArray(elem)) {
                return;
            }

            console.log(elem.image)

            return (
                <div key={i} className='box'>
                    <div className='thumbnail-container'>
                        <div className='relative thumbnail'>
                            <Image 
                                src={elem?.image ?? ""} 
                                alt={elem?.sku ?? "Immagine progetto"} 
                                fill 
                                className='object-cover' 
                            />
                        </div>
                    </div>

                    <div>
                        <h3>{elem?.name}</h3>
                    </div>

                    {/* <div style={styles.rowCol1}>
                        <button style={{
                            ...styles.actionButton,
                            ...styles.editButton,
                            ...(hoveredRow === i ? styles.actionButtonVisible : styles.actionButtonHidden)
                        }}>
                            <Edit2 size={18} />
                        </button>
                        <button
                            onClick={() => handleDelete(i, )}
                            style={{
                                ...styles.actionButton,
                                ...styles.deleteButton,
                                ...(hoveredRow === i ? styles.actionButtonVisible : styles.actionButtonHidden)
                            }}
                        >
                            <Trash2 size={18} />
                        </button>
                    </div> */}
                </div>
            )
        })

    } 

    return renderContent();
} 

export default Box;