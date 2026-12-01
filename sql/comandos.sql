use recetapp;

describe receta;

select * FROM usuario where nombre like '%noel%';
INSERT INTO usuario
(nombre, apellido, mail, usuario, contrasenia, sobre_mi, estado, rol)
VALUES
('genaro', 'reginatto', 'genaro@gmail.com', 'genaro@gmail.com', '123456789hola', NULL, 'activo', 'usuario');

SELECT * FROM receta;

SELECT * from usuario 
INNER JOIN receta on usuario.id=receta.id_usuario
where usuario.apellido like '%mar%';

SELECT nombre 
from usuario 
where estado ='activo' 
and rol ='usuario';

SELECT nombre, dificultad
from receta
WHERE dificultad= 'media'
or dificultad= 'facil';

select * from usuario where apellido like '%r%';

SELECT receta.nombre, usuario.usuario AS autor from receta inner join usuario on receta.id_usuario=usuario.id;
UPDATE usuario SET contrasenia='170103nrmc' WHERE id = 1;
SELECT * from usuario;
select * from usuario
inner join receta on receta.id_usuario=usuario.id
where usuario.nombre like '%noe%';
DESCRIBE usuario;
DESCRIBE receta;

INSERT INTO comentario (id_usuario,id_receta,contenido)
VALUES (1,1,'hola');
INSERT INTO favorito (id_usuario,id_receta) 
VALUES (1,1);

SELECT usuario.nombre, usuario.apellido from usuario
INNER JOIN favorito ON usuario.id=favorito.id_usuario
where favorito.id_receta=1;  
insert into usuario (id,nombre,apellido,mail,usuario,contrasenia,sobre_mi,estado,rol) VALUES (NULL,'juan','perez','juanprez@gmail.com','juanprez@gmail.com',12234,NULL,'activo','usuario');

select * from comentario where fechahora BETWEEN '2026-10-29' and '2026-11-03' ORDER BY fechahora DESC; 
















































SELECT usuario.nombre,usuario.apellido,  from usuario  
inner join receta on usuario.id= receta.id_usuario;














select * from receta;

select usuario.nombre, usuario.apellido, usuario.mail from usuario
WHERE apellido like '%z%';












