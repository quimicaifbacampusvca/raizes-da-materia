export function PreparationIntro({mode}:{mode:'local'|'online'}){
 return <section className="prep-intro"><span className="prep-kicker">Preparação · {mode==='local'?'Mesa local':'Mesa online'}</span><h2>Reúna os guardiões</h2><p>{mode==='local'?'Prepare a expedição no mesmo dispositivo. O mestre conduz as identificações; vence quem completar uma família química.':'Prepare a expedição em dispositivos separados. O mestre cria a sala e compartilha o convite com os guardiões.'}</p><ol className="prep-steps"><li aria-current="step">{mode==='local'?'1. Participantes':'1. Criar ou entrar'}</li><li>{mode==='local'?'2. Guardiões':'2. Sala de espera'}</li><li>3. Exploração</li></ol></section>
}
export function PreparationPreviewHeader({open,controls,onToggle}:{open:boolean;controls:string;onToggle:()=>void}){
 return <><span className="prep-kicker">Prévia da mesa</span><h2>Tabuleiro de Yggdrasil</h2><button type="button" className="prep-preview-toggle" aria-expanded={open} aria-controls={controls} onClick={onToggle}>{open?'Recolher prévia':'Ver prévia do tabuleiro'}</button></>
}
