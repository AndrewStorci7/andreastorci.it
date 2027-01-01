import { TableProvider, useTable } from "@components/table/provider/TableContext";
import { VoicesProps } from "@components/table/types";
import PersonalInfo from "@ctypes/PersonalInfo";
import { ProjectProvider, useNotification, useProjectContext } from "../provider";
import { styles } from "../table/style/style";
import Table from "@components/table/Table";
import "@astyle/wrapperPreviewStyle.css";
import React, { useState } from "react";
import { Plus } from 'lucide-react';
import { Project } from "@ctypes";
import Switch from "../edit/project/Switch";
import Box from "../box/BoxProject";

const ProjectPageContent = () => {

    const [hovered, setHovered] = useState<boolean>(false);
    const { setShowAdd, projects, contents, settings } = useTable();
    const { currentState } = useProjectContext();
    
    /// On click handler per il bottone 
    // di aggiunta di un nuovo progetto
    const onClick = () => {
        setShowAdd();
    }

    return (
        <div>
            <div className="flex justify-between items-center">
                <div>
                    <button
                    onMouseEnter={() => setHovered(true)}
                    onMouseLeave={() => setHovered(false)}
                    className='' 
                    style={{
                        ...styles.actionButton,
                        ...styles.addButton,
                        ...(hovered ? styles.addButtonHovered : {})
                    }}
                    onClick={onClick}
                    >
                        <Plus size={12} />
                        Aggiungi
                    </button>
                </div>
                <div>
                    <Switch />
                </div>
            </div>
            <div>
                {currentState.type === 'list' ? (
                    <div className="wrapper relative">
                        <Table settings={settings} contents={contents} />
                    </div>
                ) : (
                    <div>
                        <Box settings={settings} contents={projects} />
                    </div>
                )}
            </div>
        </div>
    );

}

const ProjectsPage = () => {

    const PersonalData = new PersonalInfo("it-IT");
    const { showNotification } = useNotification();
    const voices: VoicesProps[] = [
        { name: "Nome", width: 2 }, 
        { name: "Tipo", width: 1 }, 
        { name: "Descrizione", width: 3 }, 
        { name: "Linguaggi", width: 1, contentIsArray: true, infoContent: "Ogni valore deve essere diviso da una virgola" },
        { name: "Link", width: 1, show: false },
        { name: "Ruoli", width: 1, show: false, contentIsArray: true, infoContent: "Ogni valore deve essere diviso da una virgola" },
        { name: "Immagine", width: 1, show: false, typeContent: "image" },
        { name: "Sku", width: 1, show: false },
    ]

    const handleSave = async (newData: Project) => {

        const test = await PersonalData.addOneProject(newData);
        
        showNotification({
            purpose: "notification",
            title: (test.success) ? 
                "" : 
                "Errore nell'inserimento di un nuovo dato",
            message: (test.success) ? 
                "Inserimento avvenuto con successo!" : 
                "Non è stato possibile aggiugnere un nuovo dato per la tabella `projects`, controlla che i dati siano corretti e che non abbiano caratteri speciali non accettati",
            duration: (test.success) ? 4000 : 6000,
            type: (test.success) ? "completed" : "error"
        })

        if (!test.success) {
            throw test.error
        }
    }

    return (
        <ProjectProvider>
            <TableProvider
            settings={voices}
            attribute="projects"
            handleCancel={() => {}}
            handleSave={(e) => handleSave(e as Project)}
            data={{ 
                dataKeys: ["name", "type", "description", "technologies", "link", "role", "image", "sku"],
                dataValues: []
            }}
            >
                <ProjectPageContent />
            </TableProvider>
        </ProjectProvider>
    );
}

export default ProjectsPage;