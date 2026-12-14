import { useState, useEffect } from 'react';
import {
  Table,
  Form,
  Button,
  Alert,
  Modal
} from 'react-bootstrap';

const InstituicaoEnsino = () => {

// ======================================USERSTATES==================================================
    const [instituicoes, setInstituicoes] = useState([]);

    const [nomeInstituicao, setNomeInstituicao] = useState('');
    const [mensagem, setMensagem] = useState('');

    const [mostrarModal, setMostrarModal] = useState(false);
    const [instituicaoExcluir, setInstituicaoExcluir] = useState(null);

    const [idEditando, setIdEditando] = useState(null);

    const [show, setShow] = useState(false);

    const [form, setForm] = useState({
        no_entidade: "",
        co_entidade: "",
        no_uf: "",
        sg_uf: "",
        co_uf: "",
        no_municipio: "",
        co_municipio: "",
        nu_ano_censo: "",
        qt_mat_bas: ""
    });

    const [estados, setEstados] = useState([]);
    const [municipios, setMunicipios] = useState([]);

    const [ufSelecionada, setUfSelecionada] = useState("");
//================================================================================================

//======================================FUNÇOES===================================================
    const carregarInstituicoes = async () => {
    try {
        const resposta = await fetch(
            'http://localhost:3000/instituicoes'
        );

        if (!resposta.ok) {
            throw new Error('Erro ao carregar instituições.');
        }

        const dados = await resposta.json();

        const maiores = dados
            .filter(item => item.qt_mat_bas !== null)
            .sort((a, b) => b.qt_mat_bas - a.qt_mat_bas)
            .slice(0, 10);

        setInstituicoes(maiores);

    } catch (erro) {
        console.log(erro);
    }
    };
    carregarInstituicoes();
    const validateForm = () => {
        const errors = {};

        if (!form.no_entidade.trim()) {
            errors.no_entidade = "Informe o nome da instituição.";
        }

        if (!form.co_entidade) {
            errors.co_entidade = "Informe o código da instituição.";
        }

        if (!form.co_uf) {
            errors.co_uf = "Selecione uma UF.";
        }

        if (!form.co_municipio) {
            errors.co_municipio = "Selecione um município.";
        }

        if (!form.nu_ano_censo) {
            errors.nu_ano_censo = "Informe o ano do Censo.";
        }

        if (form.qt_mat_bas === "" || Number(form.qt_mat_bas) < 0) {
            errors.qt_mat_bas = "Informe uma quantidade válida de matrículas.";
        }

        setForm(prev => ({ ...prev, errors }));

        return Object.keys(errors).length === 0;
    };

    const abrirModal = (item) => {
        setInstituicaoExcluir(item);
        setMostrarModal(true);
    };

    const fecharModal = () => {
        setMostrarModal(false);
        setInstituicaoExcluir(null);
    };

    const salvarForm = (event) => {
        event.preventDefault();

        if (!validateForm()) {
            return;
        }

        if (idEditando !== null) {
            salvarEdicao(event);
        } else {
            cadastrarInstituicao(event);
        }
    };

    const showModal = () => setShow(!show);

    const handleChange = (event) => {
        setForm((prevState) => ({
            ...prevState,
            [event.target.name]: event.target.value
        }));
    };


            const excluirInstituicao = async () => {
                try {
                    const resposta = await fetch(
                        `http://localhost:3000/instituicoes/${instituicaoExcluir.id}`,
                        {
                            method: 'DELETE'
                        }
                    );

                    if (!resposta.ok) {
                        throw new Error('Erro ao excluir instituiçao.');
                    }

                    await carregarInstituicoes();

                    setMensagem('Instituiçao excluída com sucesso!');
                    fecharModal();

                } catch (erro) {
                    console.log(erro);
                    setMensagem(erro.message);
                }
            };

    const salvarEdicao = async () => {
        const dados = {
            ...form,
            co_entidade: Number(form.co_entidade),
            co_uf: Number(form.co_uf),
            co_municipio: Number(form.co_municipio),
            nu_ano_censo: Number(form.nu_ano_censo),
            qt_mat_bas: Number(form.qt_mat_bas)
        };

        delete dados.errors;

        try {
            const resposta = await fetch(
                `http://localhost:3000/instituicoes/${idEditando}`,
                {
                    method: 'PATCH',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify(dados)
                }
            );

            if (!resposta.ok) {
                throw new Error('Erro ao editar instituição.');
            }

            await carregarInstituicoes();

            setMensagem('Instituição atualizada com sucesso!');
            setShow(false);
            setIdEditando(null);

        } catch (erro) {
            console.log(erro);
            setMensagem(erro.message);
        }
    };

    const cadastrarInstituicao = async () => {
        const dados = {
            ...form,
            co_entidade: Number(form.co_entidade),
            co_uf: Number(form.co_uf),
            co_municipio: Number(form.co_municipio),
            nu_ano_censo: Number(form.nu_ano_censo),
            qt_mat_bas: Number(form.qt_mat_bas)
        };

        delete dados.errors;

        try {
            const resposta = await fetch(
                'http://localhost:3000/instituicoes',
                {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify(dados)
                }
            );

            if (!resposta.ok) {
                throw new Error('Erro ao cadastrar instituição.');
            }

            await carregarInstituicoes();

            setMensagem('Instituição cadastrada com sucesso!');
            setShow(false);

        } catch (erro) {
            console.log(erro);
            setMensagem(erro.message);
        }
    };

    useEffect(() => {
    const carregarEstados = async () => {
        try {
            const resposta = await fetch('http://localhost:3000/estados');

            if (!resposta.ok) {
                throw new Error('Erro ao carregar estados.');
            }

            const dados = await resposta.json();

            setEstados(dados);

            } catch (erro) {
                console.log(erro);
            }
        };

        carregarEstados();
    }, []);

    const editarInstituicao = async (item) => {
        setIdEditando(item.id);

        setForm({
            no_entidade: item.no_entidade || "",
            co_entidade: item.co_entidade || "",
            no_uf: item.no_uf || "",
            sg_uf: item.sg_uf || "",
            co_uf: item.co_uf || "",
            no_municipio: item.no_municipio || "",
            co_municipio: item.co_municipio || "",
            nu_ano_censo: item.nu_ano_censo || "",
            qt_mat_bas: item.qt_mat_bas ?? ""
        });
        const ufId = String(item.co_uf || "");

        setUfSelecionada(ufId);

        if (ufId) {
            try {
                const resposta = await fetch(
                    `http://localhost:3000/municipios?uf_id=${ufId}`
                );

                if (!resposta.ok) {
                    throw new Error('Erro ao carregar municípios.');
                }

                const dados = await resposta.json();
                setMunicipios(dados);

            } catch (erro) {
                console.log(erro);
            }
        } else {
            setMunicipios([]);
        }

        setMensagem("");
        setShow(true);
    };

    const handleUFChange = async (e) => {
        const ufId = e.target.value;

        setUfSelecionada(ufId);
        setMunicipios([]);

        if (!ufId) {
            setForm(prev => ({
                ...prev,
                no_uf: "",
                sg_uf: "",
                co_uf: "",
                no_municipio: "",
                co_municipio: ""
            }));
            return;
        }

        const estadoSelecionado = estados.find(
            estado => Number(estado.id) === Number(ufId)
        );

        if (!estadoSelecionado) {
            console.log("Estado não encontrado:", ufId);
            return;
        }

        setForm(prev => ({
            ...prev,
            no_uf: estadoSelecionado.nome,
            sg_uf: estadoSelecionado.sigla,
            co_uf: estadoSelecionado.id,
            no_municipio: "",
            co_municipio: ""
        }));

        try {
            const resposta = await fetch(
                `http://localhost:3000/municipios?uf_id=${ufId}`
            );

            if (!resposta.ok) {
                throw new Error("Erro ao carregar municípios.");
            }

            const dados = await resposta.json();
            setMunicipios(dados);

        } catch (erro) {
            console.log(erro);
        }
    };

    const handleMunicipioChange = (e) => {
        const municipioId = Number(e.target.value);

        const municipioSelecionado = municipios.find(
            municipio => Number(municipio.id) === municipioId
        );

        if (!municipioSelecionado) return;

        setForm(prev => ({
            ...prev,
            no_municipio: municipioSelecionado.nome,
            co_municipio: municipioSelecionado.id
        }));
    };

    const abrirModalCadastro = () => {
        setForm({
            no_entidade: "",
            co_entidade: "",
            no_uf: "",
            sg_uf: "",
            co_uf: "",
            no_municipio: "",
            co_municipio: "",
            nu_ano_censo: "",
            qt_mat_bas: ""
        });

        setIdEditando(null);
        setUfSelecionada("");
        setMunicipios([]);
        setMensagem("");
        setShow(true);
    };

//=================================================================================================================================
    return (
        
            <div>

                <h2 className="mt-4 mb-3">
                    Top 10 Maiores Matrículas
                </h2>

                <Table striped bordered hover responsive >
                    <thead>
                        <tr>
                            <th>Posiçao</th>
                            <th>Instituiçao</th>
                            <th>Municipio</th>
                            <th>Matriculas</th>
                            <th>Açoes</th>
                        </tr>
                    </thead>

                    <tbody>
                        {instituicoes.map((item, index) => (
                            <tr key={item.co_entidade}>
                                <td>{index + 1}º</td>
                                <td>{item.no_entidade}</td>
                                <td>{item.no_municipio}</td>
                                <td>
                                    {item.qt_mat_bas.toLocaleString('pt-BR')}
                                </td>
                                <td>
                                <Button
                                    variant="warning"
                                    size="sm"
                                    onClick={() => editarInstituicao(item)}
                                >
                                    Editar
                                </Button>
                                <Button
                                    variant="danger"
                                    size="sm"
                                    onClick={() => abrirModal(item)}
                                >
                                    Excluir
                                </Button>
                            </td>
                            </tr>
                        ))}
                    </tbody>
                </Table>

                <Button type="button" onClick= {abrirModalCadastro} variant="primary">Cadastrar Instituiçao</Button>
                        
                <Modal show={show} onHide={showModal}>
                    <Modal.Header closeButton>
                        <Modal.Title>Modal heading</Modal.Title>
                    </Modal.Header>
                    <Modal.Body>
                        <form>
                            <select
                                name="co_uf"
                                value={ufSelecionada}
                                onChange={handleUFChange}
                            >
                                <option value="">Selecione uma UF</option>

                                {estados.map(estado => (
                                    <option key={estado.id} value={estado.id}>
                                        {estado.nome} ({estado.sigla})
                                    </option>
                                ))}
                            </select>
                            {form.errors?.co_uf && (
                                <span className="text-danger">
                                    {form.errors.co_uf}
                                </span>
                            )}
                            <select
                                name="co_municipio"
                                value={form.co_municipio}
                                disabled={!ufSelecionada}
                                onChange={handleMunicipioChange}
                            >
                                <option value="">Selecione um município</option>

                                {municipios.map(municipio => (
                                    <option key={municipio.id} value={municipio.id}>
                                        {municipio.nome}
                                    </option>
                                ))}
                            </select>
                            {form.errors?.co_municipio && (
                                <span className="text-danger">
                                    {form.errors.co_municipio}
                                </span>
                            )}
                             <div>
                                <label>Nome da instituição:</label>
                                <input
                                    type="text"
                                    name="no_entidade"
                                    value={form.no_entidade}
                                    onChange={handleChange}
                                />
                                {form.errors?.no_entidade && (
                                    <span className="text-danger">
                                        {form.errors.no_entidade}
                                    </span>
                                )}
                            </div>

                            <div>
                                <label>Código da instituição:</label>
                                <input
                                    type="number"
                                    name="co_entidade"
                                    value={form.co_entidade}
                                    onChange={handleChange}
                                />
                                {form.errors?.co_entidade && (
                                    <span className="text-danger">
                                        {form.errors.co_entidade}
                                    </span>
                                )}
                            </div>

                            <div>
                                <label>Ano do Censo:</label>
                                <input
                                    type="number"
                                    name="nu_ano_censo"
                                    value={form.nu_ano_censo}
                                    onChange={handleChange}
                                />
                                {form.errors?.nu_ano_censo && (
                                    <span className="text-danger">
                                        {form.errors.nu_ano_censo}
                                    </span>
                                )}
                            </div>
                            <div>
                                <label>Quantidade de matrículas básicas:</label>
                                <input
                                    type="number"
                                    name="qt_mat_bas"
                                    value={form.qt_mat_bas}
                                    onChange={handleChange}
                                    min="0"
                                />
                                {form.errors?.qt_mat_bas && (
                                    <span className="text-danger">
                                        {form.errors.qt_mat_bas}
                                    </span>
                                )}
                            </div>
                        </form>
                    </Modal.Body>
                    <Modal.Footer>
                        <Button variant="secondary" onClick={showModal}>
                            Close
                        </Button>
                        <Button type="submit" variant="primary" onClick={salvarForm}>
                            Save Changes
                        </Button>
                    </Modal.Footer>
                </Modal>

                <Modal
                    show={mostrarModal}
                    onHide={fecharModal}
                    centered
                >
                    <Modal.Header closeButton>
                        <Modal.Title>Confirmar exclusao</Modal.Title>
                    </Modal.Header>

                    <Modal.Body>
                        Tem certeza?
                        {' '}
                        <strong>{instituicaoExcluir?.no_entidade}</strong>?
                    </Modal.Body>

                    <Modal.Footer>
                        <Button
                            variant="secondary"
                            onClick={fecharModal}
                        >
                            Tenho nao
                        </Button>

                        <Button
                            variant="danger"
                            onClick={excluirInstituicao}
                        >
                            Exclua
                        </Button>
                    </Modal.Footer>
                </Modal>
            </div>  
    );

};
export default InstituicaoEnsino;