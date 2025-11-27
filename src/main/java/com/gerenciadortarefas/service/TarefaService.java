package com.gerenciadortarefas.service;

import java.util.List;
import java.util.Optional;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.gerenciadortarefas.model.Tarefa;
import com.gerenciadortarefas.repository.TarefaRepository;

@Service
public class TarefaService {
    
    @Autowired
    private TarefaRepository tarefaRepository;
    
    public List<Tarefa> listarTodas() {
        return tarefaRepository.findAllByOrderByDataTerminoAsc();
    }
    
    @SuppressWarnings("null")
    public Optional<Tarefa> buscarPorId(Long id) {
        return tarefaRepository.findById(id);
    }
    
    @SuppressWarnings("null")
    public Tarefa salvar(Tarefa tarefa) {
        return tarefaRepository.save(tarefa);
    }
    
    @SuppressWarnings("null")
    public void excluir(Long id) {
        tarefaRepository.deleteById(id);
    }
    
    @SuppressWarnings("null")
    public boolean existe(Long id) {
        return tarefaRepository.existsById(id);
    }
}