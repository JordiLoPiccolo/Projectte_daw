import { useState } from "react";
import type { ReproCardProps } from "./ReproCardProps";

const ReproCard = ({ reproductor, controlVolum, stop }: ReproCardProps)=>{
    const [volum, setVolum] = useState(0);

    function handleVolum(pujabaixa: number) {
        const increment = controlVolum(pujabaixa);
        setVolum((volumActual) => Math.min(100, Math.max(0, volumActual + increment)));
    }

    return (
        <section className="repro-card" aria-label="Reproductor">
            <div className="repro-info">
                <h1>Reproductor</h1>
                <p>{reproductor.titol}</p>
            </div>
            <div className="repro-controls">
                <button aria-label="Baixar volum" onClick={() => handleVolum(-1)}>-</button>
                <button aria-label="Pujar volum" onClick={() => handleVolum(1)}>+</button>
                {reproductor.reproduint && <button onClick={stop}>Stop</button>}
            </div>
            <p className="repro-volume">Volum: {volum}</p>
        </section>
    )
}

export default ReproCard;