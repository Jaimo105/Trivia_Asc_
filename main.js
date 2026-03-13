// ------------------- INICIO ESCENA -------------------
class InicioScene extends Phaser.Scene {
    constructor(){ super("InicioScene"); }

    preload(){
        this.load.image("fondoInicio","fondo.jpg");
    }

    create(){
        this.add.image(0,0,"fondoInicio")
            .setOrigin(0)
            .setDisplaySize(this.scale.width, this.scale.height);

        const estiloBase = {
            fontFamily: "Assassin$.ttf",
            align: "center"
        };

        // Título
        this.add.text(180,200,"ASSASSIN'S QUIZ",{
            ...estiloBase,
            fontFamily: "Assassins",   // nombre que definiste en @font-face
            fontSize:"25px",
            color:"#ffffff",
            fontStyle:"bold"
        }).setOrigin(0.5);

        // Botón
        let boton = this.add.rectangle(180,550,200,60,0x550000).setInteractive();

        this.add.text(180,550,"Comienza",{
            ...estiloBase,
            fontFamily: "Assassins",   // nombre que definiste en @font-face
            fontSize:"30px",   // tamaño fijo para botones
            color:"#ffffff",
            fontStyle:"bold"
        }).setOrigin(0.5);

        boton.on("pointerdown",()=>{
            this.scene.start("TriviaScene",{ vidas:3, puntaje:0, indice:0 });
        });
    }
}

// ------------------- ESCENA DEL JUEGO -------------------
class TriviaScene extends Phaser.Scene {

    constructor(){
        super("TriviaScene");
    }

    init(data){
        // Inicializa variables con valores enviados o por defecto
        this.vidas = data.vidas ?? 3; 
        this.puntaje = data.puntaje ?? 0;
        this.indice = data.indice ?? 0;
    }

    preload(){
        // Carga la imagen de fondo del juego
        this.load.image("fondoJuego","Fondo1.jpg");
    }

    create(){
        // Fondo adaptado a cualquier pantalla
        this.add.image(0,0,"fondoJuego")
            .setOrigin(0)
            .setDisplaySize(this.scale.width, this.scale.height);

        // Arreglo de preguntas
        //0 es 1, 1 es 2, 2 es 3, 3 es 4
        this.preguntas = [
           {pregunta:"¿Cuál es el lema de los Asesinos?", opciones:["La libertad ante todo","Nada es verdad, todo está permitido","El fin justifica los medios","La unión hace la fuerza"], correcta:1},
           {pregunta:"¿Qué artefacto buscan los Templarios?", opciones:["El Santo Grial","El Arca de la Alianza","La Espada de Damocles","El Fruto del Edén"], correcta:3},
           {pregunta:"¿Quién fue el protagonista de Assassin’s Creed II?", opciones:["Altaïr Ibn-La'Ahad","Ezio Auditore da Firenze","Bayek de Siwa","Connor Kenway"], correcta:1},   
           {pregunta:"¿En qué época se ambienta Assassin’s Creed Origins?", opciones:["Edad Media","Roma Imperial","Egipto Antiguo","Revolución Francesa"], correcta:2},
           {pregunta:"¿Qué organización se enfrenta históricamente a los Asesinos?", opciones:["Los Espartanos","Los Templarios","Los Mongoles","Los Vikingos"], correcta:1},
           {pregunta:"¿Cuál es la herramienta icónica de los Asesinos?", opciones:["Hoja oculta","Ballesta","Arco y flecha","Espada larga"], correcta:0},
           {pregunta:"¿Qué personaje aparece en la saga como mentor de Ezio?", opciones:["Leonardo da Vinci","Julio César","Marco Polo","Nicolás Maquiavelo"], correcta:3},
           {pregunta:"¿En qué ciudad comienza la historia de Ezio Auditore?", opciones:["Venecia","Roma","Florencia","Milán"], correcta:2},
           {pregunta:"¿Qué personaje es el protagonista en Assassin’s Creed III?", opciones:["Edward Kenway","Altaïr Ibn-La'Ahad","Ezio Auditore","Connor Kenway"], correcta:3}, 
           {pregunta:"¿En qué ciudad se desarrolla gran parte de Assassin’s Creed Brotherhood?", opciones:["Venecia","Roma","Florencia","París"], correcta:1}
];

        // Texto de vidas y puntaje
        this.textoVidas = this.add.text(10,20,"❤️".repeat(this.vidas),{fontSize:"25px"});
        this.textoPuntaje = this.add.text(238,18,"Puntos: "+this.puntaje,{

            fontFamily: "Assassins",   // nombre que se definio de la font
            fontSize:"25px",
            color:"#ff0000",
            fontStyle:"bold"
});
        // Muestra la primera pregunta
        this.mostrarPregunta();
    }

    mostrarPregunta(){
        if(this.indice >= this.preguntas.length){
            this.scene.start("FinalScene",{gano:true,puntaje:this.puntaje});
            return;
        }

        let actual = this.preguntas[this.indice];

        // Mostrar la pregunta centrada
        this.textoPregunta = this.add.text(180,130,actual.pregunta,{
            fontFamily: "Assassins",
            fontSize:"35px",
            color:"#ff0000",
            stroke: "#ffffff",
            strokeThickness: 4,
            wordWrap:{width:300},
            align:"center"
        }).setOrigin(0.5);

        this.botones = [];

        // Crear botones para las opciones
        for(let i=0;i<4;i++){
            let boton = this.add.rectangle(180,250+i*80,300,60,0x222222)
                .setInteractive();

            let texto = this.add.text(180,250+i*80,actual.opciones[i],{
                fontSize:"14.3px"
            }).setOrigin(0.5);

            boton.on("pointerdown",()=>{ this.verificar(i); });

            this.botones.push(boton);
        }

        // Temporizador de preguntas
        this.tiempoRestante = 20;
        this.textoTiempo = this.add.text(150,20,"⏳20",{fontFamily: "Assassins",   // nombre que definiste en @font-face
    fontSize:"25px",
    color:"#ffffff",
    fontStyle:"bold" });

        this.temporizador = this.time.addEvent({
            delay: 1000,
            callback: ()=>{
                this.tiempoRestante--;
                this.textoTiempo.setText("⏳" + this.tiempoRestante);

                if(this.tiempoRestante <= 0){
                    this.temporizador.remove();
                    this.vidas--;
                    this.textoVidas.setText("❤️".repeat(this.vidas));
                    this.efectoRojo();

                    if(this.vidas <= 0){
                        this.scene.start("FinalScene",{gano:false,puntaje:this.puntaje});
                        return;
                    }

                    this.indice++;
                    this.time.delayedCall(800,()=>{
                        this.scene.restart({
                            vidas:this.vidas,
                            puntaje:this.puntaje,
                            indice:this.indice
                        });
                    });
                }
            },
            loop: true
        });
    }

    verificar(respuesta){
        let actual = this.preguntas[this.indice];
        this.temporizador.remove();

        if(respuesta === actual.correcta){
            this.puntaje++;
            this.textoPuntaje.setText("Asassin's: "+this.puntaje);
            this.efectoVerde();
        }else{
            this.vidas--;
            this.textoVidas.setText("❤️".repeat(this.vidas));
            this.efectoRojo();

            if(this.vidas <= 0){
                this.scene.start("FinalScene",{gano:false,puntaje:this.puntaje});
                return;
            }
        }

        this.indice++;
        this.time.delayedCall(800,()=>{
            this.scene.restart({
                vidas:this.vidas,
                puntaje:this.puntaje,
                indice:this.indice
            });
        });
    }

    efectoRojo(){
        let overlay = this.add.rectangle(180,320,360,640,0xff0000,0.4);
        this.tweens.add({targets: overlay, alpha: 0, duration: 400, onComplete: ()=> overlay.destroy()});
    }

    efectoVerde(){
        let overlay = this.add.rectangle(180,320,360,640,0x00ff00,0.3);
        this.tweens.add({targets: overlay, alpha: 0, duration: 300, onComplete: ()=> overlay.destroy()});
    }
}

// ------------------- ESCENA FINAL -------------------
class FinalScene extends Phaser.Scene {
    constructor(){ super("FinalScene"); }

    init(data){
        this.gano = data.gano;
        this.puntaje = data.puntaje;

        // Calcula estrellas según puntaje
        let estrellas = 0;
        if(this.puntaje >= 3) estrellas = 3;
        else if(this.puntaje === 2) estrellas = 2;
        else if(this.puntaje === 1) estrellas = 1;

        let textoEstrellas = "⭐".repeat(estrellas);
        this.add.text(180,360,textoEstrellas,{fontSize:"32px"}).setOrigin(0.5);
    }

    create(){
        this.cameras.main.setBackgroundColor("#ff0000");
        let mensaje = this.gano ? "🦅 100% de Sincronizacion  🦅" : "💀 Desincronizado 💀";

        this.add.text(180,250,mensaje,{fontSize:"20.5px"}).setOrigin(0.5);
        this.add.text(180,320,"Puntaje: "+this.puntaje,{fontSize:"30px"}).setOrigin(0.5);

        // Botón de reinicio
        let boton = this.add.rectangle(180,420,200,60,0x550000).setInteractive();
        this.add.text(180,420,"REINICIAR",{fontSize:"20px"}).setOrigin(0.5);

        boton.on("pointerdown",()=>{ this.scene.start("InicioScene"); });
    }
}

// ------------------- CONFIGURACIÓN DEL JUEGO -------------------
const config = {
    type: Phaser.AUTO,
    width: 360,
    height: 640,
    transparent: true,
    parent: "juego",
    scale:{
        mode: Phaser.Scale.FIT, // Ajusta el juego al tamaño de pantalla
        autoCenter: Phaser.Scale.CENTER_BOTH
    },
    scene:[InicioScene,TriviaScene,FinalScene] //Indica en que orden se van a ejecutar las escenas
};

const game = new Phaser.Game(config);

if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("sw.js")
      .then((registration) => {
        console.log("Service Worker registrado:", registration.scope);
      })
      .catch((error) => {
        console.log("Error al registrar Service Worker:", error);
      });
  });
}