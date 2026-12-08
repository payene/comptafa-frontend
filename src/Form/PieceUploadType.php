<?php
// frontend/src/Form/PieceUploadType.php

namespace App\Form;

use Symfony\Component\Form\AbstractType;
use Symfony\Component\Form\Extension\Core\Type\FileType;
use Symfony\Component\Form\Extension\Core\Type\TextType;
use Symfony\Component\Form\FormBuilderInterface;
use Symfony\Component\OptionsResolver\OptionsResolver;
use Symfony\Component\Validator\Constraints\File;

class PieceUploadType extends AbstractType
{
    public function buildForm(FormBuilderInterface $builder, array $options): void
    {
        $builder
            ->add('numero', TextType::class, [
                'label' => 'Numéro de pièce',
                'attr' => ['class' => 'form-control'],
            ])
            ->add('datePiece', TextType::class, [
                'label' => 'Date',
                'attr' => ['class' => 'form-control', 'type' => 'date'],
            ])
            ->add('montantTotal', TextType::class, [
                'label' => 'Montant total',
                'attr' => ['class' => 'form-control'],
            ])
            ->add('fichier', FileType::class, [
                'label' => 'Justificatif (PDF ou image)',
                'mapped' => false,
                'required' => true,
                'constraints' => [
                    new File([
                        'maxSize' => '10M',
                        'mimeTypes' => [
                            'application/pdf',
                            'image/jpeg',
                            'image/png',
                        ],
                        'mimeTypesMessage' => 'Veuillez uploader un PDF ou une image valide.',
                    ])
                ],
                'attr' => ['class' => 'form-control'],
            ]);
    }

    public function configureOptions(OptionsResolver $resolver): void
    {
        $resolver->setDefaults([]);
    }
}